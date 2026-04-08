import MsHeader from "@/components/MsHeader";
import MsSidebar from "@/components/MsSidebar";
import SupplyListContent from "@/components/supply/SupplyListContent";

const SupplyList = () => (
  <div className="h-screen flex flex-col overflow-hidden">
    <MsHeader />
    <div className="flex flex-1 overflow-hidden">
      <MsSidebar />
      <SupplyListContent />
    </div>
  </div>
);

export default SupplyList;
