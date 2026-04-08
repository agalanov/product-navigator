import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Search } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

interface PurchaseOrderOption {
  id: string;
  order_number: string;
  order_date: string;
  supplier: string;
  total_sum: number;
  status: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (orderId: string) => void;
}

const SelectPurchaseOrderDialog = ({ open, onClose, onSelect }: Props) => {
  const [orders, setOrders] = useState<PurchaseOrderOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (open) fetchOrders();
  }, [open]);

  const fetchOrders = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("purchase_orders")
      .select("id, order_number, order_date, supplier, total_sum, status")
      .order("updated_at", { ascending: false })
      .limit(100);
    setOrders(data || []);
    setLoading(false);
  };

  const filtered = orders.filter((o) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (o.order_number || "").toLowerCase().includes(q) ||
      (o.supplier || "").toLowerCase().includes(q)
    );
  });

  const formatDate = (d: string) => {
    try { return new Date(d).toLocaleDateString("ru-RU"); } catch { return d; }
  };

  const formatSum = (v: number) =>
    v.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[70vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Выбрать заказ поставщику</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            className="w-full h-9 pl-8 pr-3 text-sm rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary/40"
            placeholder="Поиск по номеру или поставщику..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex-1 overflow-y-auto -mx-6 px-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">Заказы не найдены</p>
          ) : (
            <div className="space-y-1">
              {filtered.map((o) => (
                <button
                  key={o.id}
                  className="w-full text-left px-3 py-2 rounded hover:bg-muted/50 transition-colors text-sm flex items-center gap-3"
                  onClick={() => { onSelect(o.id); onClose(); }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {o.order_number || "Без номера"} — {o.supplier || "Без поставщика"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(o.order_date)} · {o.status} · {formatSum(o.total_sum)} ₽
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SelectPurchaseOrderDialog;
