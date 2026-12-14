import { NextRequest, NextResponse } from "next/server";
import { shopifyStorefrontRequest } from "../../../../lib/shopify-storefront-server";

type CartPayload = { cart: unknown; userErrors: Array<{ message: string; field?: string[] }> };
type CartResult = { cart: unknown | null; userErrors: Array<{ message: string; field?: string[] }> };
const CART_FIELDS = `cart { id checkoutUrl totalQuantity cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } } lines(first:50) { nodes { id quantity cost { totalAmount { amount currencyCode } } merchandise { ... on ProductVariant { id title product { title featuredImage { url altText } } } } } } } userErrors { field message }`;
function jsonError(message: string, status = 400) { return NextResponse.json({ success: false, error: message }, { status }); }
export async function GET(request: NextRequest) {
  const cartId = new URL(request.url).searchParams.get("cartId") || "";
  if (!cartId || cartId.length > 2048) return jsonError("A valid cart ID is required.");
  try {
    const query = `query CartRead($id:ID!){cart(id:$id){id checkoutUrl totalQuantity cost{subtotalAmount{amount currencyCode} totalAmount{amount currencyCode}} lines(first:50){nodes{id quantity cost{totalAmount{amount currencyCode}} merchandise{... on ProductVariant{id title product{title featuredImage{url altText}}}}}}}}`;
    const data = await shopifyStorefrontRequest<{ cart: unknown | null }>(query, { id: cartId }, "no-store");
    return NextResponse.json({ success: true, cart: data.cart }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Shopify cart read error:", error);
    return jsonError(error instanceof Error ? error.message : "Unable to read cart.", 502);
  }
}
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; } catch { return jsonError("Request body must be valid JSON."); }
  const action = String(body.action || "");
  const quantity = Number(body.quantity ?? 1);
  const safeQuantity = Number.isInteger(quantity) ? Math.max(1, Math.min(99, quantity)) : 1;
  try {
    let query = ""; let variables: Record<string, unknown> = {};
    if (action === "create") {
      const merchandiseId = String(body.merchandiseId || "");
      if (!/^gid:\/\/shopify\/ProductVariant\/[0-9]+$/.test(merchandiseId)) return jsonError("A valid Shopify product variant ID is required.");
      query = `mutation CartCreate($input:CartInput!){cartCreate(input:$input){${CART_FIELDS}}}`;
      variables = { input: { lines: [{ merchandiseId, quantity: safeQuantity }] } };
    } else if (action === "add") {
      const cartId = String(body.cartId || ""); const merchandiseId = String(body.merchandiseId || "");
      if (!cartId || cartId.length > 2048) return jsonError("A valid cart ID is required.");
      if (!/^gid:\/\/shopify\/ProductVariant\/[0-9]+$/.test(merchandiseId)) return jsonError("A valid Shopify product variant ID is required.");
      query = `mutation CartLinesAdd($cartId:ID!,$lines:[CartLineInput!]!){cartLinesAdd(cartId:$cartId,lines:$lines){${CART_FIELDS}}}`;
      variables = { cartId, lines: [{ merchandiseId, quantity: safeQuantity }] };
    } else if (action === "update") {
      const cartId = String(body.cartId || ""); const lineId = String(body.lineId || "");
      if (!cartId || !lineId) return jsonError("Cart ID and line ID are required.");
      query = `mutation CartLinesUpdate($cartId:ID!,$lines:[CartLineUpdateInput!]!){cartLinesUpdate(cartId:$cartId,lines:$lines){${CART_FIELDS}}}`;
      variables = { cartId, lines: [{ id: lineId, quantity: safeQuantity }] };
    } else if (action === "remove") {
      const cartId = String(body.cartId || ""); const lineId = String(body.lineId || "");
      if (!cartId || !lineId) return jsonError("Cart ID and line ID are required.");
      query = `mutation CartLinesRemove($cartId:ID!,$lineIds:[ID!]!){cartLinesRemove(cartId:$cartId,lineIds:$lineIds){${CART_FIELDS}}}`;
      variables = { cartId, lineIds: [lineId] };
    } else return jsonError("Unsupported cart action.");

    const data = await shopifyStorefrontRequest<Record<string, CartResult>>(query, variables, "no-store");
    const payload = Object.values(data)[0];
    if (payload?.userErrors?.length) return NextResponse.json({ success: false, error: payload.userErrors.map((item) => item.message).join("; ") }, { status: 422 });
    if (!payload?.cart) return jsonError("Shopify did not return a cart.", 502);
    return NextResponse.json({ success: true, cart: payload.cart }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Shopify cart mutation error:", error);
    return jsonError(error instanceof Error ? error.message : "Unable to update Shopify cart.", 502);
  }
}
