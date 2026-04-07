import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface PurchaseOrderRow {
  id: string;
  order_number: string;
  order_date: string;
  status: string;
  supplier: string;
  warehouse: string;
  organization: string;
  total_sum: number;
  comment: string;
  updated_at: string;
  items_count: number;
}

export function usePurchaseOrders() {
  const [orders, setOrders] = useState<PurchaseOrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("purchase_orders")
      .select("*, purchase_order_items(count)")
      .order("updated_at", { ascending: false });

    if (!error && data) {
      setOrders(data.map((o: any) => ({
        ...o,
        items_count: o.purchase_order_items?.[0]?.count ?? 0,
      })));
    }
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const filtered = useMemo(() => {
    let result = orders;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.supplier.toLowerCase().includes(q) ||
          o.comment.toLowerCase().includes(q)
      );
    }
    if (statusFilter) {
      result = result.filter((o) => o.status === statusFilter);
    }
    return result;
  }, [orders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const statuses = useMemo(() => [...new Set(orders.map((o) => o.status).filter(Boolean))], [orders]);

  useEffect(() => { setPage(1); }, [search, statusFilter]);

  const deleteOrder = async (id: string) => {
    const { error } = await supabase.from("purchase_orders").delete().eq("id", id);
    if (!error) setOrders((prev) => prev.filter((o) => o.id !== id));
    return !error;
  };

  return {
    orders: paginated,
    totalCount: filtered.length,
    loading,
    search, setSearch,
    statusFilter, setStatusFilter,
    page, setPage,
    totalPages,
    statuses,
    deleteOrder,
    refetch: fetchOrders,
  };
}
