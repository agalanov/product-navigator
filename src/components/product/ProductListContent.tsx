import {
  Search, Plus, Download, Upload, Filter, Trash2,
  ChevronLeft, ChevronRight, Loader2, MoreHorizontal, X
} from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useState } from "react";

const ProductListContent = () => {
  const {
    products, totalCount, loading, search, setSearch,
    groupFilter, setGroupFilter, supplierFilter, setSupplierFilter,
    page, setPage, totalPages, groups, suppliers, deleteProduct, refetch
  } = useProducts();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === products.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(products.map((p) => p.id)));
    }
  };

  const handleDeleteSelected = async () => {
    const ids = [...selected];
    let ok = 0;
    for (const id of ids) {
      if (await deleteProduct(id)) ok++;
    }
    setSelected(new Set());
    toast.success(`Удалено ${ok} товар(ов)`);
  };

  const formatPrice = (v: number | null) =>
    v != null && v > 0 ? v.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";

  const hasActiveFilters = groupFilter || supplierFilter;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="h-10 flex items-center gap-2 px-3 border-b border-border bg-ms-toolbar shrink-0">
        <button
          className="ms-btn-primary flex items-center gap-1.5"
          onClick={() => navigate("/products/new")}
        >
          <Plus className="h-3.5 w-3.5" />
          Товар
        </button>
        <button className="ms-btn-secondary flex items-center gap-1.5">
          <Upload className="h-3.5 w-3.5" />
          Импорт
        </button>
        <button className="ms-btn-secondary flex items-center gap-1.5">
          <Download className="h-3.5 w-3.5" />
          Экспорт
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
        <button className="ms-btn-secondary p-1.5">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Search & Filter bar */}
      <div className="px-3 py-2 flex items-center gap-2 border-b border-border bg-card shrink-0">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Поиск по наименованию, артикулу, штрихкоду..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-8 pl-8 pr-3 text-[13px] rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary/40"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`ms-btn-secondary flex items-center gap-1.5 ${hasActiveFilters ? "border-primary text-primary" : ""}`}
        >
          <Filter className="h-3.5 w-3.5" />
          Фильтр
          {hasActiveFilters && (
            <span className="bg-primary text-primary-foreground text-[10px] rounded-full px-1.5 py-0.5 leading-none">
              {(groupFilter ? 1 : 0) + (supplierFilter ? 1 : 0)}
            </span>
          )}
        </button>
        <span className="text-[12px] text-muted-foreground ml-auto">
          {totalCount} товар(ов)
        </span>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="px-3 py-2 flex items-center gap-3 border-b border-border bg-muted/30 shrink-0">
          <div className="flex items-center gap-1.5">
            <label className="text-[12px] text-muted-foreground">Группа:</label>
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="h-7 text-[12px] rounded border border-border bg-background px-2 focus:outline-none focus:ring-1 focus:ring-primary/40"
            >
              <option value="">Все</option>
              {groups.map((g) => (
                <option key={g} value={g!}>{g}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <label className="text-[12px] text-muted-foreground">Поставщик:</label>
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="h-7 text-[12px] rounded border border-border bg-background px-2 focus:outline-none focus:ring-1 focus:ring-primary/40"
            >
              <option value="">Все</option>
              {suppliers.map((s) => (
                <option key={s} value={s!}>{s}</option>
              ))}
            </select>
          </div>
          {hasActiveFilters && (
            <button
              onClick={() => { setGroupFilter(""); setSupplierFilter(""); }}
              className="text-[12px] text-ms-link hover:underline"
            >
              Сбросить
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm">
            <p>{search || hasActiveFilters ? "Ничего не найдено" : "Нет товаров"}</p>
            {!search && !hasActiveFilters && (
              <button
                className="ms-btn-primary mt-3 flex items-center gap-1.5"
                onClick={() => navigate("/products/new")}
              >
                <Plus className="h-3.5 w-3.5" />
                Создать первый товар
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-card z-10">
              <tr className="border-b border-border">
                <th className="w-8 py-2 px-2">
                  <input
                    type="checkbox"
                    checked={selected.size === products.length && products.length > 0}
                    onChange={toggleAll}
                    className="rounded border-border"
                  />
                </th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Наименование</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Артикул</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Ед.</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Группа</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Поставщик</th>
                <th className="text-center py-2 px-3 font-medium text-muted-foreground">Модиф.</th>
                <th className="text-right py-2 px-3 font-medium text-muted-foreground">Цена продажи</th>
                <th className="text-right py-2 px-3 font-medium text-muted-foreground">Цена закупки</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-border hover:bg-ms-sidebar-hover cursor-pointer transition-colors"
                  onClick={() => navigate(`/products/${p.id}`)}
                >
                  <td className="py-1.5 px-2" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.has(p.id)}
                      onChange={() => toggleSelect(p.id)}
                      className="rounded border-border"
                    />
                  </td>
                  <td className="py-1.5 px-3 text-ms-link font-medium">{p.name}</td>
                  <td className="py-1.5 px-3 text-muted-foreground">{p.article_number || "—"}</td>
                  <td className="py-1.5 px-3 text-muted-foreground">{p.unit || "шт"}</td>
                  <td className="py-1.5 px-3 text-muted-foreground">{p.product_group || "—"}</td>
                  <td className="py-1.5 px-3 text-muted-foreground">{p.supplier || "—"}</td>
                  <td className="py-1.5 px-3 text-center">
                    {p.modification_count > 0 ? (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-medium rounded-full bg-primary/10 text-primary">
                        {p.modification_count}
                      </span>
                    ) : "—"}
                  </td>
                  <td className="py-1.5 px-3 text-right">{formatPrice(p.sale_price)}</td>
                  <td className="py-1.5 px-3 text-right">{formatPrice(p.buy_price)}</td>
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
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="ms-btn-secondary p-1 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-7 h-7 rounded text-[12px] ${
                  p === page
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="ms-btn-secondary p-1 disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductListContent;
