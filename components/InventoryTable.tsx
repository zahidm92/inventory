"use client";

import { useState, useCallback } from "react";
import EditModal from "./EditModal";
import DeleteConfirmModal from "./DeleteConfirmModal";

interface Product {
  id: string;
  name: string;
  sku: string | null;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  products: Product[];
  loading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onRefresh: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

function qtyClass(qty: number): string {
  if (qty === 0) return "low";
  if (qty <= 10) return "medium";
  return "ok";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function SkeletonRow() {
  return (
    <tr>
      {[120, 80, 60, 80, 100].map((w, i) => (
        <td key={i}>
          <span className="skeleton" style={{ width: w, height: 14, display: "block" }} />
        </td>
      ))}
    </tr>
  );
}

export default function InventoryTable({
  products,
  loading,
  searchQuery,
  onSearchChange,
  onRefresh,
  onError,
  onSuccess,
}: Props) {
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const handleEditClose = useCallback(() => setEditTarget(null), []);
  const handleDeleteClose = useCallback(() => setDeleteTarget(null), []);

  return (
    <section className="card" aria-labelledby="inventory-heading">
      <div className="card-header">
        <div className="card-icon" aria-hidden="true">📋</div>
        <div>
          <h2 className="card-title" id="inventory-heading">Inventory</h2>
          <p className="card-subtitle">All products stored locally via SQLite</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="table-toolbar">
        <div className="search-wrap">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            id="inventory-search"
            className="input"
            type="search"
            placeholder="Search by name or SKU…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products by name or SKU"
          />
          {searchQuery && (
            <button
              className="search-clear"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <button
          id="refresh-btn"
          className="btn btn-ghost"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh inventory"
          style={{ padding: "0.6rem 0.85rem", fontSize: "0.85rem" }}
        >
          <span className={loading ? "spinning" : ""} aria-hidden="true">⟳</span>
          {loading ? " Loading…" : " Refresh"}
        </button>

        <span className="count-badge" aria-live="polite">
          {loading ? "—" : `${products.length} item${products.length !== 1 ? "s" : ""}`}
        </span>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table aria-label="Product inventory table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">SKU</th>
              <th scope="col">Quantity</th>
              <th scope="col">Added</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 0 }}>
                  <div className="empty-state">
                    <span className="empty-state-icon" aria-hidden="true">📭</span>
                    <p className="empty-state-title">
                      {searchQuery ? "No results found" : "No products yet"}
                    </p>
                    <p className="empty-state-sub">
                      {searchQuery
                        ? `Nothing matched "${searchQuery}". Try a different search.`
                        : "Add your first product using the form above."}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td className="td-name">{p.name}</td>
                  <td className="td-sku">
                    {p.sku ?? <span className="sku-empty">—</span>}
                  </td>
                  <td>
                    <div className="td-qty">
                      <span className={`qty-chip ${qtyClass(p.quantity)}`}>
                        {p.quantity}
                      </span>
                      {p.quantity === 0 && (
                        <span style={{ fontSize: "0.72rem", color: "var(--danger)" }}>
                          Out of stock
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="td-date">{formatDate(p.createdAt)}</td>
                  <td>
                    <div className="td-actions">
                      <button
                        id={`edit-btn-${p.id}`}
                        className="btn-icon"
                        onClick={() => setEditTarget(p)}
                        aria-label={`Edit quantity for ${p.name}`}
                        title="Edit quantity"
                      >
                        ✏️
                      </button>
                      <button
                        id={`delete-btn-${p.id}`}
                        className="btn-icon danger"
                        onClick={() => setDeleteTarget(p)}
                        aria-label={`Delete ${p.name}`}
                        title="Delete product"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editTarget && (
        <EditModal
          product={editTarget}
          onClose={handleEditClose}
          onUpdated={onRefresh}
          onError={onError}
          onSuccess={onSuccess}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          product={deleteTarget}
          onClose={handleDeleteClose}
          onDeleted={onRefresh}
          onError={onError}
          onSuccess={onSuccess}
        />
      )}
    </section>
  );
}
