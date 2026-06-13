import { Order, OrderRequest } from "../../types/Order";
import { invoiceApi } from "./api";

export const allocateStock = (order: OrderRequest) =>
  invoiceApi("/inv/add", { method: "POST", body: order, auth: false });

export const viewCart = (buyerId: number): Promise<Order> =>
  invoiceApi(`/inv/cart/${buyerId}`, { method: "GET", auth: true});

// ✅ REQUIRED: backend needs X-auth-user-id
export const removeFromCart = (body: OrderRequest) =>
  invoiceApi("/inv/cart/remove", { method: "POST", body, auth: false });

export const placeInvoiceOrder = (payload: any) =>
  invoiceApi(`/inv/place-order`, { method: "POST", auth: false, body: payload });

export const updateQuantity = (orderLineItemId: number, qty: number) =>
  invoiceApi(`/inv/update-qty/${orderLineItemId}?quantity=${qty}`, {
    method: "POST",
    auth: false,   // ✅ guest allowed (if gateway open)
  });



export const getInvoicesByStatus = (buyerId: number, status: string) =>
  invoiceApi(`/inv/invoices/${buyerId}?status=${encodeURIComponent(status)}`, {
    method: "GET",
    auth: false,
  });
export const mergeCart = (guestKey: string) =>
  invoiceApi(`/inv/place-order`, {
    method: "POST",
    auth: true,
    body: { guestKey },
  });

export const viewMyCart = () =>
  invoiceApi(`/inv/cart/me`, { method: "GET", auth: true });
