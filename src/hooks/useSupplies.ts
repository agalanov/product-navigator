import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface SupplyRow {
  id: string;
  supply_number: string;
  supply_date: string;
  status: string;
  supplier: string;
  warehouse: string;
  organization: string;
  total_sum: number;
  comment: string;
  updated_at: string;
  items_count: number;
}

export function useSupplies() {
  const [supplies, setSupplies] = useState<SupplyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const fetchSupplies = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("supplies")
      .select("*, supply_items(count)")
      .order("updated_at", { ascending: false });

    if (!error && data) {
      setSupplies(data.map((o: any) => ({
        ...o,
        items_count: o.supply_items?.[0]?.count ?? 0,
      })));
    }
    setLoading(false);
  };

  useEffect(() => { fetchSupplies(); }, []);

  const filtered = useMemo(() => {
    let result = supplies;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          (o.supply_number || "").toLowerCase().includes(q) ||
          (o.supplier || "").toLowerCase().includes(q) ||
          (o.comment || "").toLowerCase().includes(q)
      );
    }
    if (statusFilter) {
      result = result.filter((o) => o.status === statusFilter);
    }
    return result;
  }, [supplies, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const statuses = useMemo(() => [...new Set(supplies.map((o) => o.status).filter(Boolean))], [supplies]);

  useEffect(() => { setPage(1); }, [search, statusFilter]);

  const deleteSupply = async (id: string) => {
    const { error } = await supabase.from("supplies").delete().eq("id", id);
    if (!error) setSupplies((prev) => prev.filter((o) => o.id !== id));
    return !error;
  };

  return {
    supplies: paginated,
    totalCount: filtered.length,
    loading,
    search, setSearch,
    statusFilter, setStatusFilter,
    page, setPage,
    totalPages,
    statuses,
    deleteSupply,
    refetch: fetchSupplies,
  };
}
