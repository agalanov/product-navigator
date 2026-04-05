import { 
  Save, X, MoreHorizontal, ChevronDown, ImagePlus, 
  Copy, Trash2, Plus, ChevronRight, Loader2
} from "lucide-react";
import { useState } from "react";
import { useProduct } from "@/hooks/useProduct";
import ProductGeneralTab from "./product/ProductGeneralTab";
import ProductModificationsTab from "./product/ProductModificationsTab";

const ProductEditForm = () => {
  const { product, productId, saving, updateField, save, resetProduct } = useProduct();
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
        <button 
          className="ms-btn-primary flex items-center gap-1.5"
          onClick={save}
          disabled={saving}
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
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
        <span>{productId ? product.name || "Товар" : "Новый товар"}</span>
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
          <ProductGeneralTab product={product} updateField={updateField} />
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
