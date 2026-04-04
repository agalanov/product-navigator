import { ChevronDown, ImagePlus, Plus, X, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { ProductData } from "@/hooks/useProduct";

interface Props {
  product: ProductData;
  updateField: <K extends keyof ProductData>(field: K, value: ProductData[K]) => void;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

const ProductGeneralTab = ({ product, updateField }: Props) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const imageUrl = product.image_url
    ? `${SUPABASE_URL}/storage/v1/object/public/product-images/${product.image_url}`
    : null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Выберите изображение");
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;

      const { error } = await supabase.storage
        .from("product-images")
        .upload(path, file, { upsert: true });

      if (error) throw error;
      updateField("image_url", path);
      toast.success("Фото загружено");
    } catch (err: any) {
      toast.error("Ошибка загрузки: " + (err.message || "Неизвестная ошибка"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = async () => {
    if (product.image_url) {
      await supabase.storage.from("product-images").remove([product.image_url]);
    }
    updateField("image_url", "");
  };

  return (
    <div className="p-4 space-y-4">
      {/* Top section: Image + Main Fields */}
      <div className="flex gap-4">
        <div className="relative w-36 h-36 shrink-0">
          {imageUrl ? (
            <div className="w-full h-full border border-border rounded bg-card overflow-hidden group">
              <img src={imageUrl} alt="Фото товара" className="w-full h-full object-cover" />
              <button
                onClick={handleRemoveImage}
                className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3 text-white" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-full h-full border border-dashed border-border rounded bg-card flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors"
            >
              {uploading ? (
                <Loader2 className="h-8 w-8 text-muted-foreground/40 animate-spin" />
              ) : (
                <>
                  <ImagePlus className="h-8 w-8 text-muted-foreground/40 mb-1" />
                  <span className="text-[11px] text-muted-foreground">Добавить фото</span>
                </>
              )}
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-3">
            <label className="ms-label w-32 text-right">Наименование</label>
            <input
              type="text"
              value={product.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Введите наименование товара"
              className="ms-input flex-1"
              autoFocus
            />
          </div>

          <div className="flex gap-4">
            <div className="flex items-center gap-3 flex-1">
              <label className="ms-label w-32 text-right">Артикул</label>
              <input
                type="text"
                value={product.article_number}
                onChange={(e) => updateField("article_number", e.target.value)}
                className="ms-input flex-1"
              />
            </div>
            <div className="flex items-center gap-3 flex-1">
              <label className="ms-label w-20 text-right">Штрихкод</label>
              <input
                type="text"
                value={product.barcode}
                onChange={(e) => updateField("barcode", e.target.value)}
                className="ms-input flex-1"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex items-center gap-3 flex-1">
              <label className="ms-label w-32 text-right">Ед. измерения</label>
              <select
                value={product.unit}
                onChange={(e) => updateField("unit", e.target.value)}
                className="ms-select flex-1"
              >
                <option value="шт">шт</option>
                <option value="кг">кг</option>
                <option value="л">л</option>
                <option value="м">м</option>
                <option value="упак">упак</option>
              </select>
            </div>
            <div className="flex items-center gap-3 flex-1">
              <label className="ms-label w-20 text-right">Группа</label>
              <div className="relative flex-1">
                <input
                  type="text"
                  value={product.product_group}
                  onChange={(e) => updateField("product_group", e.target.value)}
                  placeholder="Выберите группу"
                  className="ms-input w-full pr-7"
                />
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prices Section */}
      <div className="bg-card border border-border rounded">
        <div className="px-3 py-2 border-b border-border flex items-center justify-between">
          <h3 className="ms-section-title">Цены</h3>
          <button className="text-ms-link text-xs hover:underline flex items-center gap-1">
            <Plus className="h-3 w-3" />
            Добавить тип цены
          </button>
        </div>
        <div className="p-3">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-1.5 px-2 font-medium text-muted-foreground">Тип цены</th>
                <th className="text-right py-1.5 px-2 font-medium text-muted-foreground">Значение</th>
                <th className="text-left py-1.5 px-2 font-medium text-muted-foreground">Валюта</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border hover:bg-muted/50">
                <td className="py-1.5 px-2">Цена продажи</td>
                <td className="py-1.5 px-2">
                  <input
                    type="text"
                    value={product.sale_price}
                    onChange={(e) => updateField("sale_price", e.target.value)}
                    placeholder="0"
                    className="ms-input w-full text-right"
                  />
                </td>
                <td className="py-1.5 px-2 text-muted-foreground">руб.</td>
              </tr>
              <tr className="hover:bg-muted/50">
                <td className="py-1.5 px-2">Закупочная цена</td>
                <td className="py-1.5 px-2">
                  <input
                    type="text"
                    value={product.buy_price}
                    onChange={(e) => updateField("buy_price", e.target.value)}
                    placeholder="0"
                    className="ms-input w-full text-right"
                  />
                </td>
                <td className="py-1.5 px-2 text-muted-foreground">руб.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Additional Info Section */}
      <div className="bg-card border border-border rounded">
        <div className="px-3 py-2 border-b border-border">
          <h3 className="ms-section-title">Дополнительно</h3>
        </div>
        <div className="p-3 space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <label className="ms-label w-32 text-right">Поставщик</label>
              <div className="relative flex-1">
                <input
                  type="text"
                  value={product.supplier}
                  onChange={(e) => updateField("supplier", e.target.value)}
                  placeholder="Выберите поставщика"
                  className="ms-input w-full pr-7"
                />
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="ms-label w-32 text-right">Страна</label>
              <div className="relative flex-1">
                <input
                  type="text"
                  value={product.country}
                  onChange={(e) => updateField("country", e.target.value)}
                  placeholder="Выберите страну"
                  className="ms-input w-full pr-7"
                />
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <label className="ms-label w-32 text-right">Вес (кг)</label>
              <input
                type="text"
                value={product.weight}
                onChange={(e) => updateField("weight", e.target.value)}
                placeholder="0"
                className="ms-input flex-1"
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="ms-label w-32 text-right">Объём (м³)</label>
              <input
                type="text"
                value={product.volume}
                onChange={(e) => updateField("volume", e.target.value)}
                placeholder="0"
                className="ms-input flex-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <label className="ms-label w-32 text-right">Ставка НДС</label>
              <select
                value={product.vat_rate}
                onChange={(e) => updateField("vat_rate", e.target.value)}
                className="ms-select flex-1"
              >
                <option value="Без НДС">Без НДС</option>
                <option value="0%">0%</option>
                <option value="10%">10%</option>
                <option value="20%">20%</option>
              </select>
            </div>
            <div className="flex items-center gap-3">
              <label className="ms-label w-32 text-right">Мин. остаток</label>
              <input
                type="text"
                value={product.min_stock}
                onChange={(e) => updateField("min_stock", e.target.value)}
                placeholder="0"
                className="ms-input flex-1"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <label className="ms-label w-32 text-right pt-1.5">Описание</label>
            <textarea
              value={product.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Описание товара"
              rows={3}
              className="ms-input flex-1 h-auto py-1.5 resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductGeneralTab;
