"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import AddProductForm from "@/components/AddProductForm";
import InventoryTable from "@/components/InventoryTable";
import ToastContainer from "@/components/Toast";
import { useToast } from "@/hooks/useToast";

interface Product {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { toasts, addToast, removeToast } = useToast();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchProducts = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const url = q ? `/api/products?q=${encodeURIComponent(q)}` : "/api/products";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load");
      const data: Product[] = await res.json();
      setProducts(data);
    } catch {
      addToast("Could not load products. Please refresh.", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  // Initial load
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Debounced search
  const handleSearchChange = useCallback((q: string) => {
    setSearchQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchProducts(q), 300);
  }, [fetchProducts]);

  const handleRefresh = useCallback(() => fetchProducts(searchQuery), [fetchProducts, searchQuery]);

  return (
    <div className="main-content">
      <AddProductForm
        onAdded={handleRefresh}
        onError={(msg) => addToast(msg, "error")}
        onSuccess={(msg) => addToast(msg, "success")}
      />

      <InventoryTable
        products={products}
        loading={loading}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onRefresh={handleRefresh}
        onError={(msg) => addToast(msg, "error")}
        onSuccess={(msg) => addToast(msg, "success")}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
