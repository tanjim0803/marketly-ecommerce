"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AdminPageHeader,
  EmptyState,
  InlineAlert,
  SectionCard,
  StockPill,
  TableSkeleton,
} from "@/components/admin/ui";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ProductFormSheet } from "@/components/admin/product-form-sheet";
import { ProductThumb } from "@/components/admin/product-thumb";
import { useGetProductsQuery } from "@/redux/services/productApi";
import { useGetCategoriesQuery } from "@/redux/services/categoryApi";
import { deleteProduct } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types/product";

const PAGE_SIZE = 10;

export function ProductsManager() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notice, setNotice] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const queryArgs = {
    limit: PAGE_SIZE,
    page,
    title: search || undefined,
    categories: categorySlug ? [categorySlug] : undefined,
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProductsQuery(queryArgs);

  const {
    data: categories = [],
    refetch: refetchCategories,
  } = useGetCategoriesQuery();

  const products = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  const openCreate = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingProduct(null);
  };

  const handleSaved = async (message: string) => {
    closeForm();
    setNotice({ tone: "success", message });
    await Promise.all([refetch(), refetchCategories()]);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setNotice({
        tone: "success",
        message: `"${deleteTarget.title}" was removed from the catalog.`,
      });
      setDeleteTarget(null);

      if (products.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await refetch();
      }
    } catch (error) {
      setNotice({
        tone: "error",
        message: getApiErrorMessage(
          error,
          "Could not delete the product. Please try again.",
        ),
      });
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Catalog"
        title="Products"
        description="Browse the catalog and use the admin product endpoints to create, update, or remove items."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              {isFetching ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              Refresh
            </Button>
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              Add product
            </Button>
          </>
        }
      />

      {notice && (
        <InlineAlert tone={notice.tone}>
          <div className="flex items-start justify-between gap-3">
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </InlineAlert>
      )}

      {isError && (
        <InlineAlert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Could not load products from the API.</span>
            <button
              type="button"
              onClick={() => void refetch()}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </InlineAlert>
      )}

      <SectionCard
        title="Catalog"
        description={
          total > 0
            ? `${total} product${total === 1 ? "" : "s"} in the catalog`
            : "Products returned by the catalog API"
        }
        action={
          <span className="text-xs font-medium text-muted-foreground">
            {isFetching && !isLoading ? "Syncing…" : `Page ${page} of ${totalPages}`}
          </span>
        }
        bodyClassName="p-0"
      >
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center">
          <form onSubmit={submitSearch} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by product title…"
              className="h-10 pl-9 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </form>

          <div className="flex items-center gap-2">
            <Select
              value={categorySlug || "all"}
              onValueChange={(value) => {
                setCategorySlug(value === "all" ? "" : value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-full sm:w-52">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.slug}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              className="h-10 px-4"
              onClick={() => {
                setPage(1);
                setSearch(searchInput.trim());
              }}
            >
              Search
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Categories</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Stock</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton rows={6} columns={5} />
              ) : (
                products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-border transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <ProductThumb product={product} />
                        <div className="min-w-0">
                          <p className="max-w-64 truncate font-heading text-sm font-bold text-foreground">
                            {product.title}
                          </p>
                          <p className="max-w-64 truncate text-xs text-muted-foreground">
                            /{product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {product.categories.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {product.categories.slice(0, 2).map((category) => (
                            <span
                              key={category.id}
                              className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                            >
                              {category.name}
                            </span>
                          ))}
                          {product.categories.length > 2 && (
                            <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                              +{product.categories.length - 2}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Uncategorized
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-heading text-sm font-bold text-foreground">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StockPill quantity={product.stock_quantity} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          title={`Edit ${product.title}`}
                          aria-label={`Edit ${product.title}`}
                          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          title={`Delete ${product.title}`}
                          aria-label={`Delete ${product.title}`}
                          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && products.length === 0 && !isError && (
          <EmptyState
            icon={Package}
            title={search ? "No products match your search" : "No products yet"}
            description={
              search
                ? "Try a different title or clear the category filter."
                : "Create the first product to start building the storefront catalog."
            }
            action={
              search ? (
                <Button variant="outline" size="sm" onClick={clearSearch}>
                  Clear filters
                </Button>
              ) : (
                <Button size="sm" onClick={openCreate}>
                  <Plus className="size-4" />
                  Add product
                </Button>
              )
            }
          />
        )}

        {!isLoading && total > 0 && (
          <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">{start}</span>–
              <span className="font-semibold text-foreground">{end}</span> of{" "}
              <span className="font-semibold text-foreground">{total}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="min-w-16 text-center text-xs font-semibold text-muted-foreground">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || isFetching}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </SectionCard>

      {formOpen && (
        <ProductFormSheet
          product={editingProduct}
          categories={categories}
          onClose={closeForm}
          onSaved={handleSaved}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
        title="Delete product?"
        description={
          <>
            <span className="font-semibold text-foreground">
              {deleteTarget?.title}
            </span>{" "}
            will be permanently removed from the catalog. This cannot be undone.
          </>
        }
        confirmLabel="Delete product"
        destructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
