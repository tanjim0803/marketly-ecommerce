/**
 * Shapes returned by the cart routes.
 *
 * Mirrors `backend/app/api/schemas/cart.py`.
 */

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  product_title: string;
  quantity: number;
  price: number;
  total: number;
}

export interface CartSummary {
  items: CartItem[];
  total_quantity: number;
  total_price: number;
}
