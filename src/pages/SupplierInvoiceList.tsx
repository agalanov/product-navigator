import MsHeader from "@/components/MsHeader";
import MsSidebar from "@/components/MsSidebar";
import SupplierInvoiceListContent from "@/components/invoice/SupplierInvoiceListContent";

const SupplierInvoiceList = () => (
  <div className="h-screen flex flex-col overflow-hidden">
    <MsHeader />
    <div className="flex flex-1 overflow-hidden">
      <MsSidebar />
      <SupplierInvoiceListContent />
    </div>
  </div>
);

export default SupplierInvoiceList;
