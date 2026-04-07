import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface SupplierInvoiceItem {
  id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  price: number;
  vat_rate: string;
  sum: number;
}

export interface SupplierInvoice {
  invoice_number: string;
  invoice_date: string;
  status: string;
  supplier: string;
  warehouse: string;
  organization: string;
  currency: string;
  comment: string;
  total_sum: number;
  purchase_order_id: string | null;
}

const defaultInvoice: SupplierInvoice = {
  invoice_number: "",
  invoice_date: new Date().toISOString().slice(0, 16),
  status: "Новый",
  supplier: "",
  warehouse: "Основной склад",
  organization: "",
  currency: "RUB",
  comment: "",
  total_sum: 0,
  purchase_order_id: null,
};

export function useSupplierInvoice(editId?: string) {
  const [invoice, setInvoice] = useState<SupplierInvoice>({ ...defaultInvoice });
  const [items, setItems] = useState<SupplierInvoiceItem[]>([]);
  const [invoiceId, setInvoiceId] = useState<string | null>(editId || null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!editId);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { if (editId) fetchInvoice(editId); }, [editId]);

  const fetchInvoice = async (id: string) => {
    setLoading(true);
    const { data, error } = await supabase.from("supplier_invoices").select("*").eq("id", id).single();
    if (data && !error) {
      setInvoice({
        invoice_number: data.invoice_number || "",
        invoice_date: data.invoice_date ? data.invoice_date.slice(0, 16) : "",
        status: data.status || "Новый",
        supplier: data.supplier || "",
        warehouse: data.warehouse || "Основной склад",
        organization: data.organization || "",
        currency: data.currency || "RUB",
        comment: data.comment || "",
        total_sum: data.total_sum || 0,
        purchase_order_id: data.purchase_order_id || null,
      });
      setInvoiceId(data.id);
    }
    const { data: itemsData } = await supabase
      .from("supplier_invoice_items").select("*").eq("invoice_id", id).order("created_at", { ascending: true });
    if (itemsData) {
      setItems(itemsData.map((i: any) => ({
        id: i.id, product_id: i.product_id, product_name: i.product_name || "",
        quantity: i.quantity || 1, price: i.price || 0, vat_rate: i.vat_rate || "Без НДС", sum: i.sum || 0,
      })));
    }
    setLoading(false);
  };

  const updateField = (field: keyof SupplierInvoice, value: any) => {
    setInvoice((prev) => ({ ...prev, [field]: value }));
  };

  const recalcTotal = (updated: SupplierInvoiceItem[]) => {
    const total = updated.reduce((acc, i) => acc + i.sum, 0);
    setInvoice((prev) => ({ ...prev, total_sum: total }));
  };

  const addItem = () => {
    setItems((prev) => [...prev, {
      id: crypto.randomUUID(), product_id: null, product_name: "",
      quantity: 1, price: 0, vat_rate: "Без НДС", sum: 0,
    }]);
  };

  const updateItem = (id: string, field: keyof SupplierInvoiceItem, value: any) => {
    setItems((prev) => {
      const updated = prev.map((i) => {
        if (i.id !== id) return i;
        const next = { ...i, [field]: value };
        if (field === "quantity" || field === "price") next.sum = Number(next.quantity) * Number(next.price);
        return next;
      });
      recalcTotal(updated);
      return updated;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => { const u = prev.filter((i) => i.id !== id); recalcTotal(u); return u; });
  };

  const save = async (): Promise<string | null> => {
    setSaving(true);
    const totalSum = items.reduce((acc, i) => acc + i.sum, 0);
    const payload = {
      invoice_number: invoice.invoice_number,
      invoice_date: invoice.invoice_date ? new Date(invoice.invoice_date).toISOString() : new Date().toISOString(),
      status: invoice.status, supplier: invoice.supplier, warehouse: invoice.warehouse,
      organization: invoice.organization, currency: invoice.currency, comment: invoice.comment,
      total_sum: totalSum, purchase_order_id: invoice.purchase_order_id || null,
    };

    let savedId = invoiceId;
    if (invoiceId) {
      const { error } = await supabase.from("supplier_invoices").update(payload).eq("id", invoiceId);
      if (error) { toast.error("Ошибка сохранения"); setSaving(false); return null; }
    } else {
      const { data, error } = await supabase.from("supplier_invoices").insert(payload).select("id").single();
      if (error || !data) { toast.error("Ошибка создания"); setSaving(false); return null; }
      savedId = data.id;
      setInvoiceId(savedId);
    }

    if (savedId) {
      await supabase.from("supplier_invoice_items").delete().eq("invoice_id", savedId);
      if (items.length > 0) {
        const rows = items.map((i) => ({
          invoice_id: savedId!, product_id: i.product_id || null, product_name: i.product_name,
          quantity: i.quantity, price: i.price, vat_rate: i.vat_rate, sum: i.sum,
        }));
        await supabase.from("supplier_invoice_items").insert(rows);
      }
    }

    toast.success("Счёт сохранён");
    setSaving(false);
    return savedId;
  };

  const deleteInvoice = async (): Promise<boolean> => {
    if (!invoiceId) return false;
    setDeleting(true);
    const { error } = await supabase.from("supplier_invoices").delete().eq("id", invoiceId);
    setDeleting(false);
    if (error) { toast.error("Ошибка удаления"); return false; }
    toast.success("Счёт удалён");
    return true;
  };

  return {
    invoice, invoiceId, items, saving, loading, deleting,
    updateField, addItem, updateItem, removeItem, save, deleteInvoice,
  };
}
