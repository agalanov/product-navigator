import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface SupplyItem {
  id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  price: number;
  vat_rate: string;
  sum: number;
}

export interface Supply {
  supply_number: string;
  supply_date: string;
  status: string;
  supplier: string;
  warehouse: string;
  organization: string;
  currency: string;
  comment: string;
  total_sum: number;
}

const defaultSupply: Supply = {
  supply_number: "",
  supply_date: new Date().toISOString().slice(0, 16),
  status: "Новый",
  supplier: "",
  warehouse: "Основной склад",
  organization: "",
  currency: "RUB",
  comment: "",
  total_sum: 0,
};

export function useSupply(editId?: string) {
  const [supply, setSupply] = useState<Supply>({ ...defaultSupply });
  const [items, setItems] = useState<SupplyItem[]>([]);
  const [supplyId, setSupplyId] = useState<string | null>(editId || null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!editId);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (editId) fetchSupply(editId);
  }, [editId]);

  const fetchSupply = async (id: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("supplies")
      .select("*")
      .eq("id", id)
      .single();
    if (data && !error) {
      setSupply({
        supply_number: data.supply_number || "",
        supply_date: data.supply_date ? data.supply_date.slice(0, 16) : "",
        status: data.status || "Новый",
        supplier: data.supplier || "",
        warehouse: data.warehouse || "Основной склад",
        organization: data.organization || "",
        currency: data.currency || "RUB",
        comment: data.comment || "",
        total_sum: data.total_sum || 0,
      });
      setSupplyId(data.id);
    }
    const { data: itemsData } = await supabase
      .from("supply_items")
      .select("*")
      .eq("supply_id", id)
      .order("created_at", { ascending: true });
    if (itemsData) {
      setItems(itemsData.map((i: any) => ({
        id: i.id,
        product_id: i.product_id,
        product_name: i.product_name || "",
        quantity: i.quantity || 1,
        price: i.price || 0,
        vat_rate: i.vat_rate || "Без НДС",
        sum: i.sum || 0,
      })));
    }
    setLoading(false);
  };

  const updateField = (field: keyof Supply, value: any) => {
    setSupply((prev) => ({ ...prev, [field]: value }));
  };

  const recalcTotal = (updatedItems: SupplyItem[]) => {
    const total = updatedItems.reduce((acc, i) => acc + i.sum, 0);
    setSupply((prev) => ({ ...prev, total_sum: total }));
  };

  const addItem = () => {
    setItems((prev) => [...prev, {
      id: crypto.randomUUID(),
      product_id: null,
      product_name: "",
      quantity: 1,
      price: 0,
      vat_rate: "Без НДС",
      sum: 0,
    }]);
  };

  const updateItem = (id: string, field: keyof SupplyItem, value: any) => {
    setItems((prev) => {
      const updated = prev.map((i) => {
        if (i.id !== id) return i;
        const next = { ...i, [field]: value };
        if (field === "quantity" || field === "price") {
          next.sum = Number(next.quantity) * Number(next.price);
        }
        return next;
      });
      recalcTotal(updated);
      return updated;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      recalcTotal(updated);
      return updated;
    });
  };

  const save = async (): Promise<string | null> => {
    setSaving(true);
    const totalSum = items.reduce((acc, i) => acc + i.sum, 0);
    const payload = {
      supply_number: supply.supply_number,
      supply_date: supply.supply_date ? new Date(supply.supply_date).toISOString() : new Date().toISOString(),
      status: supply.status,
      supplier: supply.supplier,
      warehouse: supply.warehouse,
      organization: supply.organization,
      currency: supply.currency,
      comment: supply.comment,
      total_sum: totalSum,
    };

    let savedId = supplyId;
    if (supplyId) {
      const { error } = await supabase.from("supplies").update(payload).eq("id", supplyId);
      if (error) { toast.error("Ошибка сохранения"); setSaving(false); return null; }
    } else {
      const { data, error } = await supabase.from("supplies").insert(payload).select("id").single();
      if (error || !data) { toast.error("Ошибка создания"); setSaving(false); return null; }
      savedId = data.id;
      setSupplyId(savedId);
    }

    if (savedId) {
      await supabase.from("supply_items").delete().eq("supply_id", savedId);
      if (items.length > 0) {
        const rows = items.map((i) => ({
          supply_id: savedId!,
          product_id: i.product_id || null,
          product_name: i.product_name,
          quantity: i.quantity,
          price: i.price,
          vat_rate: i.vat_rate,
          sum: i.sum,
        }));
        const { error } = await supabase.from("supply_items").insert(rows);
        if (error) toast.error("Ошибка сохранения позиций");
      }
    }

    toast.success("Приёмка сохранена");
    setSaving(false);
    return savedId;
  };

  const deleteSupply = async (): Promise<boolean> => {
    if (!supplyId) return false;
    setDeleting(true);
    const { error } = await supabase.from("supplies").delete().eq("id", supplyId);
    setDeleting(false);
    if (error) { toast.error("Ошибка удаления"); return false; }
    toast.success("Приёмка удалена");
    return true;
  };

  const fillFromPurchaseOrder = async (orderId: string) => {
    const { data: po } = await supabase
      .from("purchase_orders")
      .select("*")
      .eq("id", orderId)
      .single();
    if (po) {
      setSupply((prev) => ({
        ...prev,
        supplier: po.supplier || "",
        warehouse: po.warehouse || "Основной склад",
        organization: po.organization || "",
        currency: po.currency || "RUB",
        comment: po.comment || "",
      }));
    }
    const { data: poItems } = await supabase
      .from("purchase_order_items")
      .select("*")
      .eq("order_id", orderId)
      .order("created_at", { ascending: true });
    if (poItems && poItems.length > 0) {
      const mapped = poItems.map((i: any) => ({
        id: crypto.randomUUID(),
        product_id: i.product_id || null,
        product_name: i.product_name || "",
        quantity: i.quantity || 1,
        price: i.price || 0,
        vat_rate: i.vat_rate || "Без НДС",
        sum: i.sum || 0,
      }));
      setItems(mapped);
      recalcTotal(mapped);
    }
    toast.success("Данные заполнены из заказа поставщику");
  };

  return {
    supply, supplyId, items, saving, loading, deleting,
    updateField, addItem, updateItem, removeItem, save, deleteSupply,
    fillFromPurchaseOrder,
  };
}
