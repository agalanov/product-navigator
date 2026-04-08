import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Index from "./pages/Index.tsx";
import ProductList from "./pages/ProductList.tsx";
import PurchaseOrderList from "./pages/PurchaseOrderList.tsx";
import PurchaseOrderEdit from "./pages/PurchaseOrderEdit.tsx";
import SupplierInvoiceList from "./pages/SupplierInvoiceList.tsx";
import SupplierInvoiceEdit from "./pages/SupplierInvoiceEdit.tsx";
import SupplyList from "./pages/SupplyList.tsx";
import SupplyEdit from "./pages/SupplyEdit.tsx";
import AuthPage from "./pages/AuthPage.tsx";
import ResetPassword from "./pages/ResetPassword.tsx";
import NotFound from "./pages/NotFound.tsx";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
          <Route path="/products/new" element={<ProtectedRoute><Index /></ProtectedRoute>} />
          <Route path="/products/:id" element={<ProtectedRoute><Index /></ProtectedRoute>} />
          <Route path="/purchases" element={<ProtectedRoute><PurchaseOrderList /></ProtectedRoute>} />
          <Route path="/purchases/new" element={<ProtectedRoute><PurchaseOrderEdit /></ProtectedRoute>} />
          <Route path="/purchases/:id" element={<ProtectedRoute><PurchaseOrderEdit /></ProtectedRoute>} />
          <Route path="/invoices-in" element={<ProtectedRoute><SupplierInvoiceList /></ProtectedRoute>} />
          <Route path="/invoices-in/new" element={<ProtectedRoute><SupplierInvoiceEdit /></ProtectedRoute>} />
          <Route path="/invoices-in/:id" element={<ProtectedRoute><SupplierInvoiceEdit /></ProtectedRoute>} />
          <Route path="/supplies" element={<ProtectedRoute><SupplyList /></ProtectedRoute>} />
          <Route path="/supplies/new" element={<ProtectedRoute><SupplyEdit /></ProtectedRoute>} />
          <Route path="/supplies/:id" element={<ProtectedRoute><SupplyEdit /></ProtectedRoute>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
