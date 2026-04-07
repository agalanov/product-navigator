import { useParams } from "react-router-dom";
import MsHeader from "@/components/MsHeader";
import MsSidebar from "@/components/MsSidebar";
import PurchaseOrderEditForm from "@/components/purchase/PurchaseOrderEditForm";

const PurchaseOrderEdit = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <MsHeader />
      <div className="flex flex-1 overflow-hidden">
        <MsSidebar />
        <PurchaseOrderEditForm key={id || "new"} editId={id} />
      </div>
    </div>
  );
};

export default PurchaseOrderEdit;
