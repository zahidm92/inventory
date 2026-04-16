"use client";

import { useState, FormEvent } from "react";

interface Props {
  onAdded: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

interface FieldErrors {
  name?: string[];
  quantity?: string[];
  sku?: string[];
}

export default function AddProductForm({ onAdded, onError, onSuccess }: Props) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});

    const qtyNum = parseInt(quantity, 10);
    const localErrors: FieldErrors = {};
    if (!name.trim()) localErrors.name = ["Name is required"];
    if (quantity === "") localErrors.quantity = ["Quantity is required"];
    else if (isNaN(qtyNum) || !Number.isInteger(qtyNum))
      localErrors.quantity = ["Must be a whole number"];
    else if (qtyNum < 0) localErrors.quantity = ["Cannot be negative"];

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), sku: sku.trim() || undefined, quantity: qtyNum }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.errors) {
          setErrors(data.errors as FieldErrors);
        } else {
          onError("Failed to add product. Please try again.");
        }
        return;
      }

      // Reset form
      setName("");
      setSku("");
      setQuantity("");
      setErrors({});
      onSuccess(`"${name.trim()}" added to inventory`);
      onAdded();
    } catch {
      onError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card" aria-labelledby="add-product-heading">
      <div className="card-header">
        <div className="card-icon" aria-hidden="true">➕</div>
        <div>
          <h2 className="card-title" id="add-product-heading">Add Product</h2>
          <p className="card-subtitle">Fill in the details below to add a new item</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate aria-label="Add product form">
        <div className="form-row">
          {/* Name */}
          <div className="field">
            <label htmlFor="product-name">
              Name <span className="required" aria-label="required">*</span>
            </label>
            <input
              id="product-name"
              className={`input ${errors.name ? "error" : ""}`}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Wireless Keyboard"
              aria-required="true"
              aria-describedby={errors.name ? "name-error" : undefined}
              autoComplete="off"
            />
            {errors.name && (
              <span id="name-error" className="field-error" role="alert">
                {errors.name[0]}
              </span>
            )}
          </div>

          {/* SKU */}
          <div className="field">
            <label htmlFor="product-sku">SKU</label>
            <input
              id="product-sku"
              className="input"
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="e.g. WKB-001"
              autoComplete="off"
            />
          </div>

          {/* Quantity */}
          <div className="field">
            <label htmlFor="product-quantity">
              Quantity <span className="required" aria-label="required">*</span>
            </label>
            <input
              id="product-quantity"
              className={`input ${errors.quantity ? "error" : ""}`}
              type="number"
              min={0}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              aria-required="true"
              aria-describedby={errors.quantity ? "qty-error" : undefined}
            />
            {errors.quantity && (
              <span id="qty-error" className="field-error" role="alert">
                {errors.quantity[0]}
              </span>
            )}
          </div>

          {/* Submit */}
          <div className="field" style={{ justifyContent: "flex-end" }}>
            <label style={{ visibility: "hidden" }} aria-hidden="true">Add</label>
            <button
              id="add-product-btn"
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="spinning" aria-hidden="true">⟳</span>
                  Adding…
                </>
              ) : (
                <>+ Add</>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
