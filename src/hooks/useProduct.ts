import { useState } from "react";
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
  const [productId, setProductId] = useState<string | undefined>(initialId);

  const updateField = <K extends keyof ProductData>(field: K, value: ProductData[K]) => {
    setProduct((prev) => ({ ...prev, [field]: value }));
  };

  const save = async () => {
    if (!product.name.trim()) {
      toast.error("Введите наименование товара");
      return;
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
      } else {
        const { data, error } = await supabase
          .from("products")
          .insert(record)
          .select("id")
          .single();
        if (error) throw error;
        setProductId(data.id);
        toast.success("Товар создан");
      }
    } catch (err: any) {
      toast.error("Ошибка сохранения: " + (err.message || "Неизвестная ошибка"));
    } finally {
      setSaving(false);
    }
  };

  const resetProduct = () => {
    setProduct(defaultProduct);
    setProductId(undefined);
  };

  return { product, productId, saving, updateField, save, resetProduct };
}
