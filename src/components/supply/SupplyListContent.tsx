import { Search, Plus, Trash2, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSupplies } from "@/hooks/useSupplies";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const statusColors: Record<string, string> = {
  "Новый": "bg-blue-100 text-blue-700",
  "Принят": "bg-green-100 text-green-700",
  "Отменён": "bg-red-100 text-red-700",
};

const SupplyListContent = () => {
  const {
    supplies, totalCount, loading,
    search, setSearch,
    statusFilter, setStatusFilter,
    page, setPage, totalPages,
    statuses, deleteSupply,
  } = useSupplies();
  const navigate = useNavigate();

  const formatSum = (v: number) =>
    v.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const formatDate = (d: string) => {
    if (!d) return "";
    const date = new Date(d);
    return date.toLocaleDateString("ru-RU") + " " + date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="h-10 flex items-center gap-2 px-3 border-b border-border bg-ms-toolbar shrink-0">
        <button className="ms-btn-primary flex items-center gap-1.5" onClick={() => navigate("/supplies/new")}>
          <Plus className="h-3.5 w-3.5" /> Приёмка
        </button>
        <div className="flex-1" />
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            className="h-7 pl-8 pr-3 text-[12px] rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary/40 w-52"
            placeholder="Поиск..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="ms-select h-7 text-[12px] w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Все статусы</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-card z-10">
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Номер</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Дата</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Статус</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Поставщик</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Склад</th>
                <th className="text-right py-2 px-3 font-medium text-muted-foreground">Сумма</th>
                <th className="text-right py-2 px-3 font-medium text-muted-foreground">Позиции</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {supplies.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-muted-foreground">Нет приёмок</td>
                </tr>
              ) : (
                supplies.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-border hover:bg-muted/30 cursor-pointer"
                    onClick={() => navigate(`/supplies/${s.id}`)}
                  >
                    <td className="py-1.5 px-3 text-ms-link">{s.supply_number || "—"}</td>
                    <td className="py-1.5 px-3">{formatDate(s.supply_date)}</td>
                    <td className="py-1.5 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${statusColors[s.status] || "bg-muted text-muted-foreground"}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-1.5 px-3">{s.supplier || "—"}</td>
                    <td className="py-1.5 px-3">{s.warehouse || "—"}</td>
                    <td className="py-1.5 px-3 text-right font-medium">{formatSum(s.total_sum)}</td>
                    <td className="py-1.5 px-3 text-right text-muted-foreground">{s.items_count}</td>
                    <td className="py-1.5 px-1" onClick={(e) => e.stopPropagation()}>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="p-1 text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Удалить приёмку?</AlertDialogTitle>
                            <AlertDialogDescription>Приёмка будет удалена безвозвратно.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Отмена</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteSupply(s.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Удалить</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="h-9 flex items-center justify-between px-3 border-t border-border bg-card text-[12px] text-muted-foreground shrink-0">
          <span>Показано {supplies.length} из {totalCount}</span>
          <div className="flex items-center gap-1">
            <button className="p-1 disabled:opacity-30" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span>{page} / {totalPages}</span>
            <button className="p-1 disabled:opacity-30" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplyListContent;
