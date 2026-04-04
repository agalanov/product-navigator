import MsHeader from "@/components/MsHeader";
import MsSidebar from "@/components/MsSidebar";
import ProductListContent from "@/components/product/ProductListContent";

const ProductList = () => {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <MsHeader />
      <div className="flex flex-1 overflow-hidden">
        <MsSidebar />
        <ProductListContent />
      </div>
    </div>
  );
};

export default ProductList;
