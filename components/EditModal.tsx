"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface Product {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
}

interface Props {
  product: Product;
  onClose: () => void;
  onUpdated: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export default function EditModal({ product, onClose, onUpdated, onError, onSuccess }: Props) {
  const [qty, setQty] = useState(product.quantity);
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.select();
    // Close on Escape
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const decrement = useCallback(() => setQty((q) => Math.max(0, q - 1)), []);
  const increment = useCallback(() => setQty((q) => q + 1), []);

  const handleInputChange = (val: string) => {
    setFieldError("");
    const n = parseInt(val, 10);
    if (!isNaN(n) && n >= 0) setQty(n);
    else if (val === "") setQty(0);
    else setFieldError("Must be a whole number ≥ 0");
  };

  async function handleSave() {
    if (qty < 0 || !Number.isInteger(qty)) {
      setFieldError("Must be a whole number ≥ 0");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: qty }),
      });
      if (!res.ok) {
        onError("Failed to update quantity.");
        return;
      }
      onSuccess(`"${product.name}" updated to ${qty}`);
      onUpdated();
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
      aria-labelledby="edit-modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title" id="edit-modal-title">Edit Quantity</h2>
          <p className="modal-sub">
            <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{product.name}</span>
            {product.sku && (
              <span style={{ marginLeft: 8, fontFamily: "monospace", color: "var(--text-secondary)", fontSize: "0.8rem" }}>
                {product.sku}
              </span>
            )}
          </p>
        </div>

        <div className="modal-body">
          <div className="qty-controls">
            <button
              className="qty-btn"
              onClick={decrement}
              disabled={qty <= 0}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <input
              ref={inputRef}
              id="edit-qty-input"
              className="qty-input-direct"
              type="number"
              min={0}
              step={1}
              value={qty}
              onChange={(e) => handleInputChange(e.target.value)}
              aria-label="Quantity"
            />
            <button
              className="qty-btn"
              onClick={increment}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          {fieldError && (
            <p className="field-error" role="alert" style={{ justifyContent: "center", marginTop: 8 }}>
              {fieldError}
            </p>
          )}
        </div>

        <div className="modal-footer">
          <button
            id="edit-cancel-btn"
            className="btn btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            id="edit-save-btn"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={loading || !!fieldError}
            aria-busy={loading}
          >
            {loading ? (
              <><span className="spinning" aria-hidden="true">⟳</span> Saving…</>
            ) : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
