import { useState } from "react";
import { 
  Save, X, MoreHorizontal, ChevronDown, ImagePlus, 
  Copy, Trash2, Plus, ChevronRight
} from "lucide-react";

const ProductEditForm = () => {
  const [productName, setProductName] = useState("");
  const [articleNumber, setArticleNumber] = useState("");
  const [barcode, setBarcode] = useState("");
  const [unit, setUnit] = useState("шт");
  const [group, setGroup] = useState("");
  const [supplier, setSupplier] = useState("");
  const [country, setCountry] = useState("");
  const [description, setDescription] = useState("");
  const [weight, setWeight] = useState("");
  const [volume, setVolume] = useState("");
  const [vatRate, setVatRate] = useState("Без НДС");
  const [salePrice, setSalePrice] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [minStock, setMinStock] = useState("");
  const [activeTab, setActiveTab] = useState("general");

  const tabs = [
    { id: "general", label: "Общее" },
    { id: "modifications", label: "Модификации" },
    { id: "stock", label: "Остатки" },
    { id: "history", label: "История" },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="h-10 flex items-center gap-2 px-3 border-b border-border bg-ms-toolbar shrink-0">
        <button className="ms-btn-primary flex items-center gap-1.5">
          <Save className="h-3.5 w-3.5" />
          Сохранить
        </button>
        <button className="ms-btn-secondary flex items-center gap-1.5">
          <Copy className="h-3.5 w-3.5" />
          Копировать
        </button>
        <button className="ms-btn-secondary flex items-center gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/5">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
        <div className="flex-1" />
        <button className="ms-btn-secondary p-1.5">
          <MoreHorizontal className="h-4 w-4" />
        </button>
        <button className="ms-btn-secondary p-1.5">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Breadcrumb */}
      <div className="px-4 py-2 text-xs flex items-center gap-1 text-muted-foreground border-b border-border bg-card">
        <span className="text-ms-link cursor-pointer hover:underline">Товары и услуги</span>
        <ChevronRight className="h-3 w-3" />
        <span>Новый товар</span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-card px-4 shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-[13px] border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-primary text-primary font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "general" && (
          <div className="p-4 space-y-4">
            {/* Top section: Image + Main Fields */}
            <div className="flex gap-4">
              {/* Image Upload */}
              <div className="w-36 h-36 border border-dashed border-border rounded bg-card flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors shrink-0">
                <ImagePlus className="h-8 w-8 text-muted-foreground/40 mb-1" />
                <span className="text-[11px] text-muted-foreground">Добавить фото</span>
              </div>

              {/* Main Fields */}
              <div className="flex-1 space-y-3">
                {/* Наименование */}
                <div className="flex items-center gap-3">
                  <label className="ms-label w-32 text-right">Наименование</label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Введите наименование товара"
                    className="ms-input flex-1"
                    autoFocus
                  />
                </div>

                {/* Артикул + Штрихкод */}
                <div className="flex gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <label className="ms-label w-32 text-right">Артикул</label>
                    <input
                      type="text"
                      value={articleNumber}
                      onChange={(e) => setArticleNumber(e.target.value)}
                      className="ms-input flex-1"
                    />
                  </div>
                  <div className="flex items-center gap-3 flex-1">
                    <label className="ms-label w-20 text-right">Штрихкод</label>
                    <input
                      type="text"
                      value={barcode}
                      onChange={(e) => setBarcode(e.target.value)}
                      className="ms-input flex-1"
                    />
                  </div>
                </div>

                {/* Единица измерения + Группа товаров */}
                <div className="flex gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <label className="ms-label w-32 text-right">Ед. измерения</label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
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
                        value={group}
                        onChange={(e) => setGroup(e.target.value)}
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
                          value={salePrice}
                          onChange={(e) => setSalePrice(e.target.value)}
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
                          value={buyPrice}
                          onChange={(e) => setBuyPrice(e.target.value)}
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
                        value={supplier}
                        onChange={(e) => setSupplier(e.target.value)}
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
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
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
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="0"
                      className="ms-input flex-1"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="ms-label w-32 text-right">Объём (м³)</label>
                    <input
                      type="text"
                      value={volume}
                      onChange={(e) => setVolume(e.target.value)}
                      placeholder="0"
                      className="ms-input flex-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <label className="ms-label w-32 text-right">Ставка НДС</label>
                    <select
                      value={vatRate}
                      onChange={(e) => setVatRate(e.target.value)}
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
                      value={minStock}
                      onChange={(e) => setMinStock(e.target.value)}
                      placeholder="0"
                      className="ms-input flex-1"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="flex gap-3">
                  <label className="ms-label w-32 text-right pt-1.5">Описание</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Описание товара"
                    rows={3}
                    className="ms-input flex-1 h-auto py-1.5 resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "modifications" && (
          <div className="p-4">
            <div className="bg-card border border-border rounded p-8 text-center">
              <p className="text-muted-foreground text-sm mb-3">Модификации не созданы</p>
              <button className="ms-btn-primary flex items-center gap-1.5 mx-auto">
                <Plus className="h-3.5 w-3.5" />
                Создать модификацию
              </button>
            </div>
          </div>
        )}

        {activeTab === "stock" && (
          <div className="p-4">
            <div className="bg-card border border-border rounded">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">Склад</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">В наличии</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">Резерв</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">Ожидание</th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground">Доступно</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-2 px-3 text-ms-link cursor-pointer">Основной склад</td>
                    <td className="py-2 px-3 text-right">0</td>
                    <td className="py-2 px-3 text-right">0</td>
                    <td className="py-2 px-3 text-right">0</td>
                    <td className="py-2 px-3 text-right font-medium">0</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className="bg-muted/50">
                    <td className="py-2 px-3 font-medium">Итого</td>
                    <td className="py-2 px-3 text-right font-medium">0</td>
                    <td className="py-2 px-3 text-right font-medium">0</td>
                    <td className="py-2 px-3 text-right font-medium">0</td>
                    <td className="py-2 px-3 text-right font-medium">0</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="p-4">
            <div className="bg-card border border-border rounded p-8 text-center">
              <p className="text-muted-foreground text-sm">Нет операций с данным товаром</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductEditForm;
