import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface PurchaseOrderItem {
  id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  price: number;
  vat_rate: string;
  sum: number;
}

export interface PurchaseOrder {
  order_number: string;
  order_date: string;
  status: string;
  supplier: string;
  warehouse: string;
  organization: string;
  currency: string;
  comment: string;
  total_sum: number;
}

const defaultOrder: PurchaseOrder = {
  order_number: "",
  order_date: new Date().toISOString().slice(0, 16),
  status: "Новый",
  supplier: "",
  warehouse: "Основной склад",
  organization: "",
  currency: "RUB",
  comment: "",
  total_sum: 0,
};

export function usePurchaseOrder(editId?: string) {
  const [order, setOrder] = useState<PurchaseOrder>({ ...defaultOrder });
  const [items, setItems] = useState<PurchaseOrderItem[]>([]);
  const [orderId, setOrderId] = useState<string | null>(editId || null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!editId);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (editId) fetchOrder(editId);
  }, [editId]);

  const fetchOrder = async (id: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("purchase_orders")
      .select("*")
      .eq("id", id)
      .single();
    if (data && !error) {
      setOrder({
        order_number: data.order_number || "",
        order_date: data.order_date ? data.order_date.slice(0, 16) : "",
        status: data.status || "Новый",
        supplier: data.supplier || "",
        warehouse: data.warehouse || "Основной склад",
        organization: data.organization || "",
        currency: data.currency || "RUB",
        comment: data.comment || "",
        total_sum: data.total_sum || 0,
      });
      setOrderId(data.id);
    }
    // fetch items
    const { data: itemsData } = await supabase
      .from("purchase_order_items")
      .select("*")
      .eq("order_id", id)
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

  const updateField = (field: keyof PurchaseOrder, value: any) => {
    setOrder((prev) => ({ ...prev, [field]: value }));
  };

  const recalcTotal = (updatedItems: PurchaseOrderItem[]) => {
    const total = updatedItems.reduce((acc, i) => acc + i.sum, 0);
    setOrder((prev) => ({ ...prev, total_sum: total }));
    return total;
  };

  const addItem = () => {
    const newItem: PurchaseOrderItem = {
      id: crypto.randomUUID(),
      product_id: null,
      product_name: "",
      quantity: 1,
      price: 0,
      vat_rate: "Без НДС",
      sum: 0,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const updateItem = (id: string, field: keyof PurchaseOrderItem, value: any) => {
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
      order_number: order.order_number,
      order_date: order.order_date ? new Date(order.order_date).toISOString() : new Date().toISOString(),
      status: order.status,
      supplier: order.supplier,
      warehouse: order.warehouse,
      organization: order.organization,
      currency: order.currency,
      comment: order.comment,
      total_sum: totalSum,
    };

    let savedId = orderId;
    if (orderId) {
      const { error } = await supabase.from("purchase_orders").update(payload).eq("id", orderId);
      if (error) { toast.error("Ошибка сохранения"); setSaving(false); return null; }
    } else {
      const { data, error } = await supabase.from("purchase_orders").insert(payload).select("id").single();
      if (error || !data) { toast.error("Ошибка создания"); setSaving(false); return null; }
      savedId = data.id;
      setOrderId(savedId);
    }

    // Save items: delete all then re-insert
    if (savedId) {
      await supabase.from("purchase_order_items").delete().eq("order_id", savedId);
      if (items.length > 0) {
        const rows = items.map((i) => ({
          order_id: savedId!,
          product_id: i.product_id || null,
          product_name: i.product_name,
          quantity: i.quantity,
          price: i.price,
          vat_rate: i.vat_rate,
          sum: i.sum,
        }));
        const { error } = await supabase.from("purchase_order_items").insert(rows);
        if (error) toast.error("Ошибка сохранения позиций");
      }
    }

    toast.success("Заказ сохранён");
    setSaving(false);
    return savedId;
  };

  const deleteOrder = async (): Promise<boolean> => {
    if (!orderId) return false;
    setDeleting(true);
    const { error } = await supabase.from("purchase_orders").delete().eq("id", orderId);
    setDeleting(false);
    if (error) { toast.error("Ошибка удаления"); return false; }
    toast.success("Заказ удалён");
    return true;
  };

  return {
    order, orderId, items, saving, loading, deleting,
    updateField, addItem, updateItem, removeItem, save, deleteOrder,
  };
}
