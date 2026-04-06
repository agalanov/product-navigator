import { 
  Save, X, MoreHorizontal, ChevronDown, ImagePlus, 
  Copy, Trash2, Plus, ChevronRight, Loader2
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProduct } from "@/hooks/useProduct";
import ProductGeneralTab from "./product/ProductGeneralTab";
import ProductModificationsTab from "./product/ProductModificationsTab";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  editId?: string;
}

const ProductEditForm = ({ editId }: Props) => {
  const { product, productId, saving, loading, deleting, updateField, save, deleteProduct, copyProduct } = useProduct(editId);
  const [activeTab, setActiveTab] = useState("general");
  const navigate = useNavigate();

  const tabs = [
    { id: "general", label: "Общее" },
    { id: "modifications", label: "Модификации" },
    { id: "stock", label: "Остатки" },
    { id: "history", label: "История" },
  ];

  const handleSave = async () => {
    const id = await save();
    if (id && !editId) {
      navigate(`/products/${id}`, { replace: true });
    }
  };

  const handleDelete = async () => {
    const ok = await deleteProduct();
    if (ok) navigate("/products");
  };

  const handleCopy = async () => {
    const newId = await copyProduct();
    if (newId) navigate(`/products/${newId}`);
  };

  const handleClose = () => {
    navigate("/products");
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="h-10 flex items-center gap-2 px-3 border-b border-border bg-ms-toolbar shrink-0">
        <button 
          className="ms-btn-primary flex items-center gap-1.5"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Сохранить
        </button>
        {productId && (
          <button 
            className="ms-btn-secondary flex items-center gap-1.5"
            onClick={handleCopy}
            disabled={saving}
          >
            <Copy className="h-3.5 w-3.5" />
            Копировать
          </button>
        )}
        {productId && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button 
                className="ms-btn-secondary flex items-center gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/5"
                disabled={deleting}
              >
                {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Удалить товар?</AlertDialogTitle>
                <AlertDialogDescription>
                  Товар «{product.name}» и все его модификации будут удалены безвозвратно.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Удалить
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        <div className="flex-1" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="ms-btn-secondary p-1.5">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {productId && (
              <DropdownMenuItem onClick={handleCopy}>
                <Copy className="h-3.5 w-3.5 mr-2" />
                Дублировать товар
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => navigate("/products/new")}>
              <Plus className="h-3.5 w-3.5 mr-2" />
              Новый товар
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <button className="ms-btn-secondary p-1.5" onClick={handleClose}>
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Breadcrumb */}
      <div className="px-4 py-2 text-xs flex items-center gap-1 text-muted-foreground border-b border-border bg-card">
        <span 
          className="text-ms-link cursor-pointer hover:underline"
          onClick={() => navigate("/products")}
        >
          Товары и услуги
        </span>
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
          <ProductModificationsTab productId={productId} />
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
