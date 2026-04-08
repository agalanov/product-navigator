import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Characteristic {
  id: string;
  name: string;
  sort_order: number;
  values: CharacteristicValue[];
}

export interface CharacteristicValue {
  id: string;
  characteristic_id: string;
  value: string;
  sort_order: number;
}

export interface Modification {
  id: string;
  product_id: string;
  name: string;
  article_number: string;
  barcode: string;
  sale_price: number;
  buy_price: number;
  image_url: string;
  values: { characteristic_id: string; value_id: string; value_text: string }[];
}

export function useModifications(productId?: string) {
  const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);
  const [modifications, setModifications] = useState<Modification[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    try {
      // Fetch characteristics with values
      const { data: chars, error: charsErr } = await supabase
        .from("product_characteristics")
        .select("id, name, sort_order")
        .eq("product_id", productId)
        .order("sort_order");
      if (charsErr) throw charsErr;

      const charIds = (chars || []).map((c) => c.id);
      let allValues: CharacteristicValue[] = [];
      if (charIds.length > 0) {
        const { data: vals, error: valsErr } = await supabase
          .from("characteristic_values")
          .select("id, characteristic_id, value, sort_order")
          .in("characteristic_id", charIds)
          .order("sort_order");
        if (valsErr) throw valsErr;
        allValues = vals || [];
      }

      const fullChars: Characteristic[] = (chars || []).map((c) => ({
        ...c,
        values: allValues.filter((v) => v.characteristic_id === c.id),
      }));
      setCharacteristics(fullChars);

      // Fetch modifications
      const { data: mods, error: modsErr } = await supabase
        .from("product_modifications")
        .select("id, product_id, name, article_number, barcode, sale_price, buy_price, image_url")
        .eq("product_id", productId)
        .order("created_at");
      if (modsErr) throw modsErr;

      const modIds = (mods || []).map((m) => m.id);
      let allModValues: { modification_id: string; characteristic_value_id: string }[] = [];
      if (modIds.length > 0) {
        const { data: mvs, error: mvsErr } = await supabase
          .from("modification_values")
          .select("modification_id, characteristic_value_id")
          .in("modification_id", modIds);
        if (mvsErr) throw mvsErr;
        allModValues = mvs || [];
      }

      const fullMods: Modification[] = (mods || []).map((m) => ({
        ...m,
        article_number: m.article_number || "",
        barcode: m.barcode || "",
        sale_price: m.sale_price || 0,
        buy_price: m.buy_price || 0,
        image_url: m.image_url || "",
        values: allModValues
          .filter((mv) => mv.modification_id === m.id)
          .map((mv) => {
            const cv = allValues.find((v) => v.id === mv.characteristic_value_id);
            const char = fullChars.find((c) => c.id === cv?.characteristic_id);
            return {
              characteristic_id: cv?.characteristic_id || "",
              value_id: mv.characteristic_value_id,
              value_text: cv?.value || "",
            };
          }),
      }));
      setModifications(fullMods);
    } catch (err: any) {
      toast.error("Ошибка загрузки модификаций");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addCharacteristic = async (name: string) => {
    if (!productId) {
      toast.error("Сначала сохраните товар");
      return;
    }
    const { error } = await supabase.from("product_characteristics").insert({
      product_id: productId,
      name,
      sort_order: characteristics.length,
    });
    if (error) { toast.error("Ошибка создания характеристики"); return; }
    await fetchData();
  };

  const removeCharacteristic = async (id: string) => {
    const { error } = await supabase.from("product_characteristics").delete().eq("id", id);
    if (error) { toast.error("Ошибка удаления характеристики"); return; }
    await fetchData();
  };

  const addCharacteristicValue = async (characteristicId: string, value: string) => {
    const char = characteristics.find((c) => c.id === characteristicId);
    const { error } = await supabase.from("characteristic_values").insert({
      characteristic_id: characteristicId,
      value,
      sort_order: char?.values.length || 0,
    });
    if (error) { toast.error("Ошибка добавления значения"); return; }
    await fetchData();
  };

  const removeCharacteristicValue = async (valueId: string) => {
    const { error } = await supabase.from("characteristic_values").delete().eq("id", valueId);
    if (error) { toast.error("Ошибка удаления значения"); return; }
    await fetchData();
  };

  const generateModifications = async () => {
    if (!productId) return;
    if (characteristics.length === 0 || characteristics.some((c) => c.values.length === 0)) {
      toast.error("Добавьте характеристики и значения");
      return;
    }

    // Generate cartesian product of all characteristic values
    const valueSets = characteristics.map((c) => c.values);
    const combos = cartesian(valueSets);

    // Delete existing modifications for this product
    await supabase.from("product_modifications").delete().eq("product_id", productId);

    for (const combo of combos) {
      const name = combo.map((v) => v.value).join(" / ");
      const { data: mod, error: modErr } = await supabase
        .from("product_modifications")
        .insert({ product_id: productId, name })
        .select("id")
        .single();
      if (modErr) continue;

      const mvInserts = combo.map((v) => ({
        modification_id: mod.id,
        characteristic_value_id: v.id,
      }));
      await supabase.from("modification_values").insert(mvInserts);
    }

    toast.success(`Создано ${combos.length} модификаций`);
    await fetchData();
  };

  const updateModification = async (modId: string, field: string, value: string | number) => {
    const updateData: Record<string, string | number> = { [field]: value };
    const { error } = await supabase
      .from("product_modifications")
      .update(updateData as any)
      .eq("id", modId);
    if (error) { toast.error("Ошибка обновления"); return; }
    await fetchData();
  };

  const deleteModification = async (modId: string) => {
    const { error } = await supabase.from("product_modifications").delete().eq("id", modId);
    if (error) { toast.error("Ошибка удаления"); return; }
    await fetchData();
  };

  return {
    characteristics,
    modifications,
    loading,
    addCharacteristic,
    removeCharacteristic,
    addCharacteristicValue,
    removeCharacteristicValue,
    generateModifications,
    updateModification,
    deleteModification,
    refetch: fetchData,
  };
}

function cartesian(arrays: CharacteristicValue[][]): CharacteristicValue[][] {
  if (arrays.length === 0) return [[]];
  const [first, ...rest] = arrays;
  const restCombos = cartesian(rest);
  return first.flatMap((v) => restCombos.map((combo) => [v, ...combo]));
}
