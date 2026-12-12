"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  PackagePlus,
  Pencil,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { ShopProduct } from "@/lib/shop";

export type AdminBookingRow = {
  id: string;
  service: string;
  serviceOption: string | null;
  petName: string | null;
  dogBreed: string;
  dogAge: string;
  dogSize: string | null;
  preferredAt: string;
  preferredTime: string | null;
  notes: string | null;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
};

const categorySuggestions = [
  "Leads",
  "Belts & collars",
  "Chains",
  "Grooming",
  "Masks",
  "Training",
  "Treats & Toys",
];

const bookingStatuses: AdminBookingRow["status"][] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

export function AdminShopManager({
  initialProducts,
  initialBookings,
  dbReady,
}: {
  initialProducts: ShopProduct[];
  initialBookings: AdminBookingRow[];
  dbReady: boolean;
}) {
  const [tab, setTab] = useState<"shop" | "bookings">("shop");
  const [items, setItems] = useState<ShopProduct[]>(initialProducts);
  const [bookings, setBookings] = useState<AdminBookingRow[]>(initialBookings);

  // Create form state
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Leads");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Edit modal / inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function handleFilePick(file: File | null) {
    setError("");
    if (!file) {
      setImageFile(null);
      setPreviewUrl("");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Image must be 4 MB or smaller.");
      return;
    }
    setImageFile(file);
    setImageUrl("");
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function createProduct(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!name.trim() || !category.trim() || !description.trim()) {
      setError("Please fill in the product name, category, and description.");
      return;
    }
    if (!imageFile && !imageUrl.trim()) {
      setError("Please upload a product image or provide an image URL.");
      return;
    }

    setBusy(true);
    try {
      const formData = new FormData();
      formData.set("name", name.trim());
      formData.set("category", category.trim());
      formData.set("description", description.trim());
      if (price.trim()) formData.set("price", price.trim());
      if (imageFile) {
        formData.set("imageFile", imageFile);
      } else {
        formData.set("imageUrl", imageUrl.trim());
      }

      const res = await fetch("/api/admin/products", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed.");

      setItems((prev) => [json.product, ...prev]);
      setName("");
      setPrice("");
      setDescription("");
      setImageUrl("");
      setImageFile(null);
      setPreviewUrl("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setNotice("Product uploaded and published to the shop!");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not upload product.");
    } finally {
      setBusy(false);
    }
  }

  async function seedStarterProducts() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/products/seed", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not seed items.");

      const listRes = await fetch("/api/admin/products");
      const listJson = await listRes.json();
      if (listRes.ok && Array.isArray(listJson.products)) {
        setItems(listJson.products);
      }
      setNotice(
        json.seeded
          ? `Imported ${json.seeded} starter shop items. You can now edit or replace their photos!`
          : json.message || "Starter items ready."
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not seed items.");
    } finally {
      setBusy(false);
    }
  }

  function startEdit(item: ShopProduct) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditCategory(item.category);
    setEditPrice(item.price || "");
    setEditDescription(item.description);
    setEditFile(null);
    setEditPreview(item.image);
    setError("");
    setNotice("");
  }

  async function saveEdit(id: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const formData = new FormData();
      formData.set("name", editName.trim());
      formData.set("category", editCategory.trim());
      formData.set("price", editPrice.trim());
      formData.set("description", editDescription.trim());
      if (editFile) formData.set("imageFile", editFile);

      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update.");

      setItems((prev) =>
        prev.map((item) => (item.id === id ? json.product : item))
      );
      setEditingId(null);
      setNotice("Product updated.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update product.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(item: ShopProduct) {
    setError("");
    try {
      const formData = new FormData();
      formData.set("active", String(!item.active));
      const res = await fetch(`/api/admin/products/${item.id}`, {
        method: "PATCH",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update status.");
      setItems((prev) =>
        prev.map((entry) => (entry.id === item.id ? json.product : entry))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not toggle visibility.");
    }
  }

  async function deleteProduct(id: string, title: string) {
    if (!window.confirm(`Delete "${title}" from the shop?`)) return;
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed.");
      setItems((prev) => prev.filter((item) => item.id !== id));
      setNotice(`Removed "${title}".`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete product.");
    }
  }

  async function updateBookingStatus(
    id: string,
    status: AdminBookingRow["status"]
  ) {
    setError("");
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed.");
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: json.booking.status } : b))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update booking.");
    }
  }

  return (
    <div className="admin-shell">
      {!dbReady && (
        <div className="admin-alert admin-alert--warn">
          <strong>Database migration needed:</strong> Run{" "}
          <code>npx prisma db push</code> against your PostgreSQL database so
          newly uploaded shop items can be stored.
        </div>
      )}

      <div className="admin-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "shop"}
          className={`admin-tab ${tab === "shop" ? "is-active" : ""}`}
          onClick={() => setTab("shop")}
        >
          <ImagePlus size={15} /> Shop &amp; Images ({items.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "bookings"}
          className={`admin-tab ${tab === "bookings" ? "is-active" : ""}`}
          onClick={() => setTab("bookings")}
        >
          <Sparkles size={15} /> Booking Requests ({bookings.length})
        </button>
      </div>

      {error && (
        <p className="booking-form-error" role="alert" style={{ marginBottom: 18 }}>
          {error}
        </p>
      )}
      {notice && (
        <p className="admin-notice" role="status">
          <Check size={15} /> {notice}
        </p>
      )}

      {tab === "shop" ? (
        <div className="admin-grid">
          {/* Upload Form Card */}
          <section className="panel admin-upload-panel">
            <h2>
              <PackagePlus size={20} /> Add Shop Product
            </h2>
            <p className="admin-sub">
              Upload a photo directly from your computer or phone — it will
              appear immediately in The Little Shop.
            </p>

            <form onSubmit={createProduct} className="admin-form">
              <div
                className="upload-dropzone"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0] || null;
                  handleFilePick(file);
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  hidden
                  onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
                />
                {previewUrl ? (
                  <div className="upload-preview-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Product preview"
                      className="upload-preview-img"
                    />
                    <span className="upload-change-hint">
                      Click to replace image
                    </span>
                  </div>
                ) : (
                  <div className="upload-empty">
                    <UploadCloud size={28} />
                    <strong>Click or drag a product photo here</strong>
                    <span>JPG, PNG, WEBP or GIF (max 4 MB)</span>
                  </div>
                )}
              </div>

              <label className="booking-field">
                <span className="booking-field-label">Product Name</span>
                <input
                  className="booking-pill-input"
                  type="text"
                  placeholder="e.g. Rope Everyday Lead"
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <div className="admin-two-col">
                <label className="booking-field">
                  <span className="booking-field-label">Category</span>
                  <input
                    className="booking-pill-input"
                    type="text"
                    list="shop-categories"
                    placeholder="e.g. Leads"
                    maxLength={60}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                  <datalist id="shop-categories">
                    {categorySuggestions.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </label>

                <label className="booking-field">
                  <span className="booking-field-label">
                    Price <small>(optional)</small>
                  </span>
                  <input
                    className="booking-pill-input"
                    type="text"
                    placeholder="e.g. LKR 3,500"
                    maxLength={40}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </label>
              </div>

              <label className="booking-field">
                <span className="booking-field-label">Description</span>
                <textarea
                  className="booking-textarea"
                  placeholder="Short description for shoppers..."
                  maxLength={600}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>

              {!imageFile && (
                <label className="booking-field">
                  <span className="booking-field-label">
                    Or paste an Image URL <small>(optional)</small>
                  </span>
                  <input
                    className="booking-pill-input"
                    type="url"
                    placeholder="https://..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </label>
              )}

              <button
                type="submit"
                className="booking-submit-btn"
                disabled={busy}
              >
                {busy ? "Uploading…" : "Publish to Shop"}
              </button>
            </form>
          </section>

          {/* Existing Products List */}
          <section className="panel">
            <div className="admin-list-head">
              <div>
                <h2>Shop Catalog</h2>
                <p className="admin-sub">
                  Manage items displayed on the Little Shop page.
                </p>
              </div>
              {items.length === 0 && dbReady && (
                <button
                  type="button"
                  className="button button-blush"
                  disabled={busy}
                  onClick={seedStarterProducts}
                >
                  Import 6 Starter Items
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="booking-empty">
                <ImagePlus size={26} />
                <h3>No custom shop items in database yet</h3>
                <p>
                  The public shop is currently displaying the 6 built-in starter
                  items. Upload a product on the left or import the starter items
                  to customize their photos.
                </p>
              </div>
            ) : (
              <div className="admin-product-list">
                {items.map((item) =>
                  editingId === item.id ? (
                    <article className="admin-product-card is-editing" key={item.id}>
                      <div className="admin-edit-grid">
                        <label className="admin-edit-photo">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={editPreview} alt={editName} />
                          <span>Replace photo</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            hidden
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              if (file) {
                                setEditFile(file);
                                setEditPreview(URL.createObjectURL(file));
                              }
                            }}
                          />
                        </label>
                        <div className="admin-edit-fields">
                          <input
                            className="booking-pill-input"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Product name"
                          />
                          <div className="admin-two-col">
                            <input
                              className="booking-pill-input"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              placeholder="Category"
                            />
                            <input
                              className="booking-pill-input"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              placeholder="Price (optional)"
                            />
                          </div>
                          <textarea
                            className="booking-textarea"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Description"
                          />
                          <div className="admin-card-actions">
                            <button
                              type="button"
                              className="button"
                              disabled={busy}
                              onClick={() => saveEdit(item.id)}
                            >
                              <Check size={14} /> Save
                            </button>
                            <button
                              type="button"
                              className="button button-outline"
                              onClick={() => setEditingId(null)}
                            >
                              <X size={14} /> Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ) : (
                    <article className="admin-product-card" key={item.id}>
                      <div className="admin-product-thumb">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized={item.image.startsWith("/api/")}
                          sizes="110px"
                        />
                      </div>
                      <div className="admin-product-body">
                        <div className="admin-product-top">
                          <strong>{item.name}</strong>
                          <span
                            className={`admin-badge ${
                              item.active ? "is-live" : "is-hidden"
                            }`}
                          >
                            {item.active ? "Live" : "Hidden"}
                          </span>
                        </div>
                        <div className="admin-product-meta">
                          <span>{item.category}</span>
                          {item.price && <span>· {item.price}</span>}
                        </div>
                        <p>{item.description}</p>
                        <div className="admin-card-actions">
                          <button
                            type="button"
                            className="care-book-btn"
                            onClick={() => startEdit(item)}
                          >
                            <Pencil size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            className="care-book-btn"
                            onClick={() => toggleActive(item)}
                          >
                            {item.active ? (
                              <>
                                <EyeOff size={12} /> Hide
                              </>
                            ) : (
                              <>
                                <Eye size={12} /> Show
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className="care-book-btn admin-delete-btn"
                            onClick={() => deleteProduct(item.id, item.name)}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        </div>
      ) : (
        <section className="panel">
          <h2>Recent Booking Requests</h2>
          {bookings.length === 0 ? (
            <div className="booking-empty">
              <Sparkles size={24} />
              <h3>No booking requests yet</h3>
              <p>Incoming customer bookings will appear here.</p>
            </div>
          ) : (
            <div className="booking-list">
              {bookings.map((b) => (
                <article className="booking-item" key={b.id}>
                  <div>
                    <div className="booking-service">
                      {b.service}
                      {b.serviceOption ? ` · ${b.serviceOption}` : ""}
                    </div>
                    <div className="booking-meta">
                      <strong>{b.petName || "Dog"}</strong> ({b.dogBreed} ·{" "}
                      {b.dogAge}
                      {b.dogSize ? ` · ${b.dogSize}` : ""}) —{" "}
                      {new Date(b.preferredAt).toLocaleDateString("en-LK", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                      {b.preferredTime ? ` at ${b.preferredTime}` : ""}
                    </div>
                    <div className="booking-meta">
                      Owner: {b.customerName} ({b.customerEmail}
                      {b.customerPhone ? ` · ${b.customerPhone}` : ""})
                    </div>
                    {b.notes && (
                      <div className="booking-meta">Note: {b.notes}</div>
                    )}
                  </div>

                  <select
                    aria-label={`Status for ${b.petName || b.service}`}
                    className="admin-status-select"
                    value={b.status}
                    onChange={(e) =>
                      updateBookingStatus(
                        b.id,
                        e.target.value as AdminBookingRow["status"]
                      )
                    }
                  >
                    {bookingStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
