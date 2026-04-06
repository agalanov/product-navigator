import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ProductData {
  id?: string;
  name: string;
  article_number: string;
  barcode: string;
  unit: string;
  product_group: string;
  supplier: string;
  country: string;
  description: string;
  weight: string;
  volume: string;
  vat_rate: string;
  sale_price: string;
  buy_price: string;
  min_stock: string;
  image_url: string;
}

const defaultProduct: ProductData = {
  name: "",
  article_number: "",
  barcode: "",
  unit: "шт",
  product_group: "",
  supplier: "",
  country: "",
  description: "",
  weight: "",
  volume: "",
  vat_rate: "Без НДС",
  sale_price: "",
  buy_price: "",
  min_stock: "",
  image_url: "",
};

export function useProduct(initialId?: string) {
  const [product, setProduct] = useState<ProductData>(defaultProduct);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [productId, setProductId] = useState<string | undefined>(initialId);

  const fetchProduct = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      setProduct({
        name: data.name || "",
        article_number: data.article_number || "",
        barcode: data.barcode || "",
        unit: data.unit || "шт",
        product_group: data.product_group || "",
        supplier: data.supplier || "",
        country: data.country || "",
        description: data.description || "",
        weight: data.weight ? String(data.weight) : "",
        volume: data.volume ? String(data.volume) : "",
        vat_rate: data.vat_rate || "Без НДС",
        sale_price: data.sale_price ? String(data.sale_price) : "",
        buy_price: data.buy_price ? String(data.buy_price) : "",
        min_stock: data.min_stock ? String(data.min_stock) : "",
        image_url: data.image_url || "",
      });
      setProductId(data.id);
    } catch (err: any) {
      toast.error("Ошибка загрузки товара");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) {
      fetchProduct(initialId);
    }
  }, [initialId, fetchProduct]);

  const updateField = <K extends keyof ProductData>(field: K, value: ProductData[K]) => {
    setProduct((prev) => ({ ...prev, [field]: value }));
  };

  const save = async (): Promise<string | undefined> => {
    if (!product.name.trim()) {
      toast.error("Введите наименование товара");
      return undefined;
    }

    setSaving(true);
    try {
      const record = {
        name: product.name,
        article_number: product.article_number || null,
        barcode: product.barcode || null,
        unit: product.unit,
        product_group: product.product_group || null,
        supplier: product.supplier || null,
        country: product.country || null,
        description: product.description || null,
        weight: product.weight ? Number(product.weight) : 0,
        volume: product.volume ? Number(product.volume) : 0,
        vat_rate: product.vat_rate,
        sale_price: product.sale_price ? Number(product.sale_price) : 0,
        buy_price: product.buy_price ? Number(product.buy_price) : 0,
        min_stock: product.min_stock ? Number(product.min_stock) : 0,
        image_url: product.image_url || null,
      };

      if (productId) {
        const { error } = await supabase
          .from("products")
          .update(record)
          .eq("id", productId);
        if (error) throw error;
        toast.success("Товар сохранён");
        return productId;
      } else {
        const { data, error } = await supabase
          .from("products")
          .insert(record)
          .select("id")
          .single();
        if (error) throw error;
        setProductId(data.id);
        toast.success("Товар создан");
        return data.id;
      }
    } catch (err: any) {
      toast.error("Ошибка сохранения: " + (err.message || "Неизвестная ошибка"));
      return undefined;
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (): Promise<boolean> => {
    if (!productId) return false;
    setDeleting(true);
    try {
      // Delete related data first
      await supabase.from("product_modifications").delete().eq("product_id", productId);
      const { data: chars } = await supabase
        .from("product_characteristics")
        .select("id")
        .eq("product_id", productId);
      if (chars && chars.length > 0) {
        const charIds = chars.map(c => c.id);
        await supabase.from("characteristic_values").delete().in("characteristic_id", charIds);
        await supabase.from("product_characteristics").delete().eq("product_id", productId);
      }
      // Delete product image from storage
      if (product.image_url) {
        await supabase.storage.from("product-images").remove([product.image_url]);
      }
      const { error } = await supabase.from("products").delete().eq("id", productId);
      if (error) throw error;
      toast.success("Товар удалён");
      return true;
    } catch (err: any) {
      toast.error("Ошибка удаления: " + (err.message || "Неизвестная ошибка"));
      return false;
    } finally {
      setDeleting(false);
    }
  };

  const copyProduct = async (): Promise<string | undefined> => {
    if (!product.name.trim()) {
      toast.error("Нечего копировать");
      return undefined;
    }
    setSaving(true);
    try {
      const record = {
        name: product.name + " (копия)",
        article_number: product.article_number || null,
        barcode: null, // barcode should be unique
        unit: product.unit,
        product_group: product.product_group || null,
        supplier: product.supplier || null,
        country: product.country || null,
        description: product.description || null,
        weight: product.weight ? Number(product.weight) : 0,
        volume: product.volume ? Number(product.volume) : 0,
        vat_rate: product.vat_rate,
        sale_price: product.sale_price ? Number(product.sale_price) : 0,
        buy_price: product.buy_price ? Number(product.buy_price) : 0,
        min_stock: product.min_stock ? Number(product.min_stock) : 0,
        image_url: product.image_url || null,
      };
      const { data, error } = await supabase
        .from("products")
        .insert(record)
        .select("id")
        .single();
      if (error) throw error;
      toast.success("Товар скопирован");
      return data.id;
    } catch (err: any) {
      toast.error("Ошибка копирования: " + (err.message || "Неизвестная ошибка"));
      return undefined;
    } finally {
      setSaving(false);
    }
  };

  const resetProduct = () => {
    setProduct(defaultProduct);
    setProductId(undefined);
  };

  return {
    product, productId, saving, loading, deleting,
    updateField, save, resetProduct, deleteProduct, copyProduct,
  };
}
