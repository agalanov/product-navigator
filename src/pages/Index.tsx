import MsHeader from "@/components/MsHeader";
import MsSidebar from "@/components/MsSidebar";
import ProductEditForm from "@/components/ProductEditForm";

const Index = () => {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <MsHeader />
      <div className="flex flex-1 overflow-hidden">
        <MsSidebar />
        <ProductEditForm />
      </div>
    </div>
  );
};

export default Index;
