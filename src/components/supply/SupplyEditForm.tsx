import {
  Save, X, Trash2, Plus, ChevronRight, Loader2, FileInput
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSupply } from "@/hooks/useSupply";
import SelectPurchaseOrderDialog from "@/components/supply/SelectPurchaseOrderDialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Props {
  editId?: string;
}

const statusOptions = ["Новый", "Принят", "Отменён"];
const vatOptions = ["Без НДС", "0%", "10%", "20%"];

const SupplyEditForm = ({ editId }: Props) => {
  const {
    supply, supplyId, items, saving, loading, deleting,
    updateField, addItem, updateItem, removeItem, save, deleteSupply,
    fillFromPurchaseOrder,
  } = useSupply(editId);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [poDialogOpen, setPoDialogOpen] = useState(false);

  // Auto-fill from PO if fromOrder query param is present
  const [autoFilled, setAutoFilled] = useState(false);
  if (!editId && !autoFilled) {
    const fromOrder = searchParams.get("fromOrder");
    if (fromOrder) {
      setAutoFilled(true);
      fillFromPurchaseOrder(fromOrder);
    }
  }

  const handleSave = async () => {
    const id = await save();
    if (id && !editId) navigate(`/supplies/${id}`, { replace: true });
  };

  const handleDelete = async () => {
    if (await deleteSupply()) navigate("/supplies");
  };

  const formatSum = (v: number) =>
    v.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="h-10 flex items-center gap-2 px-3 border-b border-border bg-ms-toolbar shrink-0">
        <button className="ms-btn-primary flex items-center gap-1.5" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Сохранить
        </button>
        {supplyId && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="ms-btn-secondary flex items-center gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/5" disabled={deleting}>
                {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Удалить приёмку?</AlertDialogTitle>
                <AlertDialogDescription>Приёмка и все её позиции будут удалены безвозвратно.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Удалить</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        {!supplyId && (
          <button className="ms-btn-secondary flex items-center gap-1.5" onClick={() => setPoDialogOpen(true)}>
            <FileInput className="h-3.5 w-3.5" />
            На основании
          </button>
        )}
        <div className="flex-1" />
        <button className="ms-btn-secondary p-1.5" onClick={() => navigate("/supplies")}>
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Breadcrumb */}
      <div className="px-4 py-2 text-xs flex items-center gap-1 text-muted-foreground border-b border-border bg-card">
        <span className="text-ms-link cursor-pointer hover:underline" onClick={() => navigate("/supplies")}>Приёмки</span>
        <ChevronRight className="h-3 w-3" />
        <span>{supplyId ? (supply.supply_number || "Приёмка") : "Новая приёмка"}</span>
      </div>

      <SelectPurchaseOrderDialog
        open={poDialogOpen}
        onClose={() => setPoDialogOpen(false)}
        onSelect={(orderId) => fillFromPurchaseOrder(orderId)}
      />

      {/* Form */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-4 max-w-5xl">
          {/* Header fields */}
          <div className="bg-card border border-border rounded p-4">
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              <div className="flex items-center gap-3">
                <label className="ms-label w-28">Номер</label>
                <input className="ms-input flex-1" value={supply.supply_number} onChange={(e) => updateField("supply_number", e.target.value)} placeholder="Авто" />
              </div>
              <div className="flex items-center gap-3">
                <label className="ms-label w-28">Дата</label>
                <input type="datetime-local" className="ms-input flex-1" value={supply.supply_date} onChange={(e) => updateField("supply_date", e.target.value)} />
              </div>
              <div className="flex items-center gap-3">
                <label className="ms-label w-28">Статус</label>
                <select className="ms-select flex-1" value={supply.status} onChange={(e) => updateField("status", e.target.value)}>
                  {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-3">
                <label className="ms-label w-28">Поставщик</label>
                <input className="ms-input flex-1" value={supply.supplier} onChange={(e) => updateField("supplier", e.target.value)} placeholder="Введите поставщика" />
              </div>
              <div className="flex items-center gap-3">
                <label className="ms-label w-28">Склад</label>
                <input className="ms-input flex-1" value={supply.warehouse} onChange={(e) => updateField("warehouse", e.target.value)} />
              </div>
              <div className="flex items-center gap-3">
                <label className="ms-label w-28">Организация</label>
                <input className="ms-input flex-1" value={supply.organization} onChange={(e) => updateField("organization", e.target.value)} placeholder="Введите организацию" />
              </div>
            </div>
          </div>

          {/* Items table */}
          <div className="bg-card border border-border rounded">
            <div className="flex items-center justify-between px-4 py-2 border-b border-border">
              <span className="ms-section-title">Позиции</span>
              <button className="ms-btn-secondary flex items-center gap-1.5 text-[12px] h-7 px-3" onClick={addItem}>
                <Plus className="h-3 w-3" /> Добавить позицию
              </button>
            </div>
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground w-8">№</th>
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground">Наименование</th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground w-24">Кол-во</th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground w-28">Цена</th>
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground w-28">НДС</th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground w-28">Сумма</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-muted-foreground text-sm">
                      Нет позиций. Нажмите «Добавить позицию».
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => (
                    <tr key={item.id} className="border-b border-border">
                      <td className="py-1.5 px-3 text-muted-foreground">{idx + 1}</td>
                      <td className="py-1.5 px-3">
                        <input
                          className="w-full h-7 px-2 text-[13px] rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary/40"
                          value={item.product_name}
                          onChange={(e) => updateItem(item.id, "product_name", e.target.value)}
                          placeholder="Название товара"
                        />
                      </td>
                      <td className="py-1.5 px-3">
                        <input
                          type="number"
                          className="w-full h-7 px-2 text-[13px] text-right rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary/40"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, "quantity", Number(e.target.value))}
                          min={0}
                        />
                      </td>
                      <td className="py-1.5 px-3">
                        <input
                          type="number"
                          className="w-full h-7 px-2 text-[13px] text-right rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary/40"
                          value={item.price}
                          onChange={(e) => updateItem(item.id, "price", Number(e.target.value))}
                          min={0}
                        />
                      </td>
                      <td className="py-1.5 px-3">
                        <select
                          className="w-full h-7 px-2 text-[12px] rounded border border-border bg-background"
                          value={item.vat_rate}
                          onChange={(e) => updateItem(item.id, "vat_rate", e.target.value)}
                        >
                          {vatOptions.map((v) => <option key={v} value={v}>{v}</option>)}
                        </select>
                      </td>
                      <td className="py-1.5 px-3 text-right font-medium">{formatSum(item.sum)}</td>
                      <td className="py-1.5 px-1">
                        <button onClick={() => removeItem(item.id)} className="p-1 text-muted-foreground hover:text-destructive">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {items.length > 0 && (
                <tfoot>
                  <tr className="bg-muted/30">
                    <td colSpan={5} className="py-2 px-3 text-right font-medium">Итого:</td>
                    <td className="py-2 px-3 text-right font-bold">{formatSum(supply.total_sum)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {/* Comment */}
          <div className="bg-card border border-border rounded p-4">
            <label className="ms-label block mb-1">Комментарий</label>
            <textarea
              className="w-full h-20 px-3 py-2 text-[13px] rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary/40 resize-none"
              value={supply.comment}
              onChange={(e) => updateField("comment", e.target.value)}
              placeholder="Комментарий к приёмке..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupplyEditForm;
