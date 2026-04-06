import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ProductRow {
  id: string;
  name: string;
  article_number: string | null;
  barcode: string | null;
  unit: string | null;
  product_group: string | null;
  supplier: string | null;
  sale_price: number | null;
  buy_price: number | null;
  min_stock: number | null;
  updated_at: string;
  modification_count: number;
}

export function useProducts() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [supplierFilter, setSupplierFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("id, name, article_number, barcode, unit, product_group, supplier, sale_price, buy_price, min_stock, updated_at, product_modifications(count)")
      .order("updated_at", { ascending: false });

    if (!error && data) {
      setProducts(data.map((p: any) => ({
        ...p,
        modification_count: p.product_modifications?.[0]?.count ?? 0,
        product_modifications: undefined,
      })));
    }

    if (!error && data) {
      setProducts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filtered = useMemo(() => {
    let result = products;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.article_number && p.article_number.toLowerCase().includes(q)) ||
          (p.barcode && p.barcode.toLowerCase().includes(q))
      );
    }
    if (groupFilter) {
      result = result.filter((p) => p.product_group === groupFilter);
    }
    if (supplierFilter) {
      result = result.filter((p) => p.supplier === supplierFilter);
    }
    return result;
  }, [products, search, groupFilter, supplierFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const groups = useMemo(() => [...new Set(products.map((p) => p.product_group).filter(Boolean))], [products]);
  const suppliers = useMemo(() => [...new Set(products.map((p) => p.supplier).filter(Boolean))], [products]);

  useEffect(() => {
    setPage(1);
  }, [search, groupFilter, supplierFilter]);

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
    return !error;
  };

  return {
    products: paginated,
    totalCount: filtered.length,
    loading,
    search,
    setSearch,
    groupFilter,
    setGroupFilter,
    supplierFilter,
    setSupplierFilter,
    page,
    setPage,
    totalPages,
    groups,
    suppliers,
    deleteProduct,
    refetch: fetchProducts,
  };
}
