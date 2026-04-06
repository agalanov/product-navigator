import { Plus, Trash2, RefreshCw, X, Loader2, ImagePlus } from "lucide-react";
import { useState, useRef } from "react";
import { useModifications } from "@/hooks/useModifications";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  productId?: string;
}

const ProductModificationsTab = ({ productId }: Props) => {
  const {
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
  } = useModifications(productId);

  const [newCharName, setNewCharName] = useState("");
  const [newValues, setNewValues] = useState<Record<string, string>>({});
  const [editingMod, setEditingMod] = useState<string | null>(null);
  const [uploadingModId, setUploadingModId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeModForUpload, setActiveModForUpload] = useState<string | null>(null);

  const handleModImageUpload = async (modId: string, file: File) => {
    setUploadingModId(modId);
    try {
      const ext = file.name.split(".").pop();
      const path = `modifications/${modId}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);
      await updateModification(modId, "image_url", urlData.publicUrl);
      toast.success("Фото загружено");
    } catch {
      toast.error("Ошибка загрузки фото");
    } finally {
      setUploadingModId(null);
    }
  };

  const handleRemoveModImage = async (modId: string, imageUrl: string) => {
    try {
      const pathMatch = imageUrl.split("/product-images/")[1];
      if (pathMatch) {
        await supabase.storage.from("product-images").remove([pathMatch]);
      }
      await updateModification(modId, "image_url", "");
    } catch {
      toast.error("Ошибка удаления фото");
    }
  };

  if (!productId) {
    return (
      <div className="p-4">
        <div className="bg-card border border-border rounded p-8 text-center">
          <p className="text-muted-foreground text-sm">
            Сначала сохраните товар, чтобы добавить модификации
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-4 flex justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const handleAddChar = () => {
    if (!newCharName.trim()) return;
    addCharacteristic(newCharName.trim());
    setNewCharName("");
  };

  const handleAddValue = (charId: string) => {
    const val = newValues[charId]?.trim();
    if (!val) return;
    addCharacteristicValue(charId, val);
    setNewValues((prev) => ({ ...prev, [charId]: "" }));
  };

  return (
    <div className="p-4 space-y-4">
      {/* Characteristics Section */}
      <div className="bg-card border border-border rounded">
        <div className="px-3 py-2 border-b border-border flex items-center justify-between">
          <h3 className="ms-section-title">Характеристики</h3>
        </div>
        <div className="p-3 space-y-3">
          {characteristics.map((char) => (
            <div key={char.id} className="border border-border rounded p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-medium text-foreground">{char.name}</span>
                <button
                  onClick={() => removeCharacteristic(char.id)}
                  className="text-destructive hover:text-destructive/80 p-0.5"
                  title="Удалить характеристику"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {char.values.map((v) => (
                  <span
                    key={v.id}
                    className="inline-flex items-center gap-1 bg-muted text-foreground text-[12px] px-2 py-0.5 rounded"
                  >
                    {v.value}
                    <button
                      onClick={() => removeCharacteristicValue(v.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newValues[char.id] || ""}
                  onChange={(e) =>
                    setNewValues((prev) => ({ ...prev, [char.id]: e.target.value }))
                  }
                  onKeyDown={(e) => e.key === "Enter" && handleAddValue(char.id)}
                  placeholder="Новое значение..."
                  className="ms-input flex-1 text-[12px]"
                />
                <button
                  onClick={() => handleAddValue(char.id)}
                  className="ms-btn-secondary text-[12px] px-2 py-1"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}

          <div className="flex gap-2">
            <input
              type="text"
              value={newCharName}
              onChange={(e) => setNewCharName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddChar()}
              placeholder="Название характеристики (например: Размер, Цвет)"
              className="ms-input flex-1"
            />
            <button
              onClick={handleAddChar}
              className="ms-btn-primary flex items-center gap-1.5 text-[13px]"
            >
              <Plus className="h-3.5 w-3.5" />
              Добавить
            </button>
          </div>
        </div>
      </div>

      {/* Generate button */}
      {characteristics.length > 0 && (
        <button
          onClick={generateModifications}
          className="ms-btn-primary flex items-center gap-1.5 text-[13px]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Сгенерировать модификации
        </button>
      )}

      {/* Modifications Table */}
      {modifications.length > 0 && (
        <div className="bg-card border border-border rounded">
          <div className="px-3 py-2 border-b border-border">
            <h3 className="ms-section-title">
              Модификации ({modifications.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-center py-2 px-3 font-medium text-muted-foreground w-14">
                    Фото
                  </th>
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground">
                    Название
                  </th>
                  {characteristics.map((c) => (
                    <th
                      key={c.id}
                      className="text-left py-2 px-3 font-medium text-muted-foreground"
                    >
                      {c.name}
                    </th>
                  ))}
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground">
                    Артикул
                  </th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground">
                    Штрихкод
                  </th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground">
                    Цена продажи
                  </th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground">
                    Закупочная
                  </th>
                  <th className="text-center py-2 px-3 font-medium text-muted-foreground w-10">
                  </th>
                </tr>
              </thead>
              <tbody>
                {modifications.map((mod) => (
                  <tr
                    key={mod.id}
                    className="border-b border-border hover:bg-muted/50"
                  >
                    <td className="py-1.5 px-3">
                      <div className="flex items-center justify-center">
                        {uploadingModId === mod.id ? (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        ) : mod.image_url ? (
                          <div className="relative group w-9 h-9">
                            <img
                              src={mod.image_url}
                              alt={mod.name}
                              className="w-9 h-9 object-cover rounded border border-border"
                            />
                            <button
                              onClick={() => handleRemoveModImage(mod.id, mod.image_url)}
                              className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setActiveModForUpload(mod.id);
                              fileInputRef.current?.click();
                            }}
                            className="w-9 h-9 border border-dashed border-border rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/50 transition-colors"
                          >
                            <ImagePlus className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-1.5 px-3 font-medium text-foreground">
                      {mod.name}
                    </td>
                    {characteristics.map((c) => {
                      const mv = mod.values.find(
                        (v) => v.characteristic_id === c.id
                      );
                      return (
                        <td key={c.id} className="py-1.5 px-3 text-muted-foreground">
                          {mv?.value_text || "—"}
                        </td>
                      );
                    })}
                    <td className="py-1.5 px-3">
                      <input
                        type="text"
                        defaultValue={mod.article_number}
                        onBlur={(e) =>
                          updateModification(mod.id, "article_number", e.target.value)
                        }
                        className="ms-input w-24 text-right text-[12px]"
                      />
                    </td>
                    <td className="py-1.5 px-3">
                      <input
                        type="text"
                        defaultValue={mod.barcode}
                        onBlur={(e) =>
                          updateModification(mod.id, "barcode", e.target.value)
                        }
                        className="ms-input w-28 text-right text-[12px]"
                      />
                    </td>
                    <td className="py-1.5 px-3">
                      <input
                        type="text"
                        defaultValue={mod.sale_price || ""}
                        onBlur={(e) =>
                          updateModification(
                            mod.id,
                            "sale_price",
                            Number(e.target.value) || 0
                          )
                        }
                        className="ms-input w-24 text-right text-[12px]"
                      />
                    </td>
                    <td className="py-1.5 px-3">
                      <input
                        type="text"
                        defaultValue={mod.buy_price || ""}
                        onBlur={(e) =>
                          updateModification(
                            mod.id,
                            "buy_price",
                            Number(e.target.value) || 0
                          )
                        }
                        className="ms-input w-24 text-right text-[12px]"
                      />
                    </td>
                    <td className="py-1.5 px-3 text-center">
                      <button
                        onClick={() => deleteModification(mod.id)}
                        className="text-muted-foreground hover:text-destructive p-0.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && activeModForUpload) {
            handleModImageUpload(activeModForUpload, file);
          }
          e.target.value = "";
          setActiveModForUpload(null);
        }}
      />
    </div>
  );
};

export default ProductModificationsTab;
