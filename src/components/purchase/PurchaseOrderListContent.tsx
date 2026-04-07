import {
  Search, Plus, Download, Trash2,
  ChevronLeft, ChevronRight, Loader2, X, Filter
} from "lucide-react";
import { usePurchaseOrders } from "@/hooks/usePurchaseOrders";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState } from "react";

const statusColors: Record<string, string> = {
  "Новый": "bg-blue-100 text-blue-700",
  "Подтверждён": "bg-green-100 text-green-700",
  "Отправлен": "bg-yellow-100 text-yellow-800",
  "Выполнен": "bg-emerald-100 text-emerald-700",
  "Отменён": "bg-red-100 text-red-700",
};

const PurchaseOrderListContent = () => {
  const {
    orders, totalCount, loading, search, setSearch,
    statusFilter, setStatusFilter,
    page, setPage, totalPages, statuses, deleteOrder,
  } = usePurchaseOrders();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === orders.length) setSelected(new Set());
    else setSelected(new Set(orders.map((o) => o.id)));
  };

  const handleDeleteSelected = async () => {
    let ok = 0;
    for (const id of selected) {
      if (await deleteOrder(id)) ok++;
    }
    setSelected(new Set());
    toast.success(`Удалено ${ok} заказ(ов)`);
  };

  const formatSum = (v: number) =>
    v > 0 ? v.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";

  const formatDate = (d: string) => {
    try { return new Date(d).toLocaleDateString("ru-RU"); } catch { return d; }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="h-10 flex items-center gap-2 px-3 border-b border-border bg-ms-toolbar shrink-0">
        <button
          className="ms-btn-primary flex items-center gap-1.5"
          onClick={() => navigate("/purchases/new")}
        >
          <Plus className="h-3.5 w-3.5" />
          Заказ
        </button>
        {selected.size > 0 && (
          <button
            className="ms-btn-secondary flex items-center gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/5"
            onClick={handleDeleteSelected}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Удалить ({selected.size})
          </button>
        )}
        <div className="flex-1" />
      </div>

      {/* Search */}
      <div className="px-3 py-2 flex items-center gap-2 border-b border-border bg-card shrink-0">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Поиск по номеру, поставщику..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-8 pl-8 pr-3 text-[13px] rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary/40"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {statuses.length > 0 && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 text-[12px] rounded border border-border bg-background px-2"
          >
            <option value="">Все статусы</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
        <span className="text-[12px] text-muted-foreground ml-auto">
          {totalCount} заказ(ов)
        </span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm">
            <p>{search || statusFilter ? "Ничего не найдено" : "Нет заказов поставщикам"}</p>
            {!search && !statusFilter && (
              <button
                className="ms-btn-primary mt-3 flex items-center gap-1.5"
                onClick={() => navigate("/purchases/new")}
              >
                <Plus className="h-3.5 w-3.5" />
                Создать первый заказ
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-card z-10">
              <tr className="border-b border-border">
                <th className="w-8 py-2 px-2">
                  <input type="checkbox" checked={selected.size === orders.length && orders.length > 0} onChange={toggleAll} className="rounded border-border" />
                </th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Номер</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Дата</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Статус</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Поставщик</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Склад</th>
                <th className="text-center py-2 px-3 font-medium text-muted-foreground">Позиции</th>
                <th className="text-right py-2 px-3 font-medium text-muted-foreground">Сумма</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr
                  key={o.id}
                  className="border-b border-border hover:bg-ms-sidebar-hover cursor-pointer transition-colors"
                  onClick={() => navigate(`/purchases/${o.id}`)}
                >
                  <td className="py-1.5 px-2" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={selected.has(o.id)} onChange={() => toggleSelect(o.id)} className="rounded border-border" />
                  </td>
                  <td className="py-1.5 px-3 text-ms-link font-medium">{o.order_number || "—"}</td>
                  <td className="py-1.5 px-3 text-muted-foreground">{formatDate(o.order_date)}</td>
                  <td className="py-1.5 px-3">
                    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${statusColors[o.status] || "bg-muted text-muted-foreground"}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-1.5 px-3 text-muted-foreground">{o.supplier || "—"}</td>
                  <td className="py-1.5 px-3 text-muted-foreground">{o.warehouse || "—"}</td>
                  <td className="py-1.5 px-3 text-center">{o.items_count || "—"}</td>
                  <td className="py-1.5 px-3 text-right font-medium">{formatSum(o.total_sum)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="h-9 flex items-center justify-between px-3 border-t border-border bg-card shrink-0 text-[12px]">
          <span className="text-muted-foreground">
            {(page - 1) * 25 + 1}–{Math.min(page * 25, totalCount)} из {totalCount}
          </span>
          <div className="flex items-center gap-1">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="ms-btn-secondary p-1 disabled:opacity-40">
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} className={`w-7 h-7 rounded text-[12px] ${p === page ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                {p}
              </button>
            ))}
            <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="ms-btn-secondary p-1 disabled:opacity-40">
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseOrderListContent;
