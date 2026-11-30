export type ShippingStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface ShippingStatusRecord {
  id: string;
  order_id: string;
  status: ShippingStatus;
  updated_at: string;
}

export interface AdminAccessResponse {
  message: string;
}

export interface AdminEndpoint {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  label: string;
  group: "Products" | "Categories" | "Shipping" | "Account";
  adminOnly: boolean;
  note?: string;
}
