import MsHeader from "@/components/MsHeader";
import MsSidebar from "@/components/MsSidebar";
import PurchaseOrderListContent from "@/components/purchase/PurchaseOrderListContent";

const PurchaseOrderList = () => {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <MsHeader />
      <div className="flex flex-1 overflow-hidden">
        <MsSidebar />
        <PurchaseOrderListContent />
      </div>
    </div>
  );
};

export default PurchaseOrderList;
