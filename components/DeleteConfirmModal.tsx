"use client";

import { useState, useEffect } from "react";

interface Product {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
}

interface Props {
  product: Product;
  onClose: () => void;
  onDeleted: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export default function DeleteConfirmModal({ product, onClose, onDeleted, onError, onSuccess }: Props) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  async function handleDelete() {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      if (!res.ok) {
        onError("Failed to delete product.");
        return;
      }
      onSuccess(`"${product.name}" removed from inventory`);
      onDeleted();
      onClose();
    } catch {
      onError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title" id="delete-modal-title">Delete Product?</h2>
          <p className="modal-sub">This action cannot be undone</p>
        </div>

        <div className="modal-body">
          <div className="danger-zone">
            You are about to permanently delete{" "}
            <strong>&ldquo;{product.name}&rdquo;</strong>
            {product.sku && (
              <> (SKU: <strong>{product.sku}</strong>)</>
            )}
            . This will remove it and its quantity ({product.quantity}) from your inventory.
          </div>
        </div>

        <div className="modal-footer">
          <button
            id="delete-cancel-btn"
            className="btn btn-ghost"
            onClick={onClose}
            disabled={loading}
            autoFocus
          >
            Cancel
          </button>
          <button
            id="delete-confirm-btn"
            className="btn btn-danger"
            onClick={handleDelete}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <><span className="spinning" aria-hidden="true">⟳</span> Deleting…</>
            ) : "Delete Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
