import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface SupplierInvoiceRow {
  id: string;
  invoice_number: string;
  invoice_date: string;
  status: string;
  supplier: string;
  warehouse: string;
  organization: string;
  total_sum: number;
  comment: string;
  updated_at: string;
  items_count: number;
}

export function useSupplierInvoices() {
  const [invoices, setInvoices] = useState<SupplierInvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const fetchInvoices = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("supplier_invoices")
      .select("*, supplier_invoice_items(count)")
      .order("updated_at", { ascending: false });

    if (!error && data) {
      setInvoices(data.map((o: any) => ({
        ...o,
        items_count: o.supplier_invoice_items?.[0]?.count ?? 0,
      })));
    }
    setLoading(false);
  };

  useEffect(() => { fetchInvoices(); }, []);

  const filtered = useMemo(() => {
    let result = invoices;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.invoice_number.toLowerCase().includes(q) ||
          o.supplier.toLowerCase().includes(q)
      );
    }
    if (statusFilter) result = result.filter((o) => o.status === statusFilter);
    return result;
  }, [invoices, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const statuses = useMemo(() => [...new Set(invoices.map((o) => o.status).filter(Boolean))], [invoices]);

  useEffect(() => { setPage(1); }, [search, statusFilter]);

  const deleteInvoice = async (id: string) => {
    const { error } = await supabase.from("supplier_invoices").delete().eq("id", id);
    if (!error) setInvoices((prev) => prev.filter((o) => o.id !== id));
    return !error;
  };

  return {
    invoices: paginated, totalCount: filtered.length, loading,
    search, setSearch, statusFilter, setStatusFilter,
    page, setPage, totalPages, statuses, deleteInvoice, refetch: fetchInvoices,
  };
}
