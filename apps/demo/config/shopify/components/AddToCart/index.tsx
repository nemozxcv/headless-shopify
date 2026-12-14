import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import AddToCartView from "./view";
export type AddToCartProps = WithLayout<{ variantId: string; productHandle: string; syncKey: string; quantity: number; label: string }>;
const Internal: ComponentConfig<AddToCartProps> = {
  label: "Shopify Add to Cart",
  fields: { variantId: { type: "text", label: "Variant ID (optional)" }, productHandle: { type: "text", label: "Product handle (optional)" }, syncKey: { type: "text", label: "Variant selector sync key" }, quantity: { type: "number", label: "Quantity", min: 1, max: 99 }, label: { type: "text", label: "Button label" } },
  defaultProps: { variantId: "", productHandle: "", syncKey: "product", quantity: 1, label: "Add to cart" },
  render: (props) => <AddToCartView {...props} />,
};
export const AddToCart = withLayout(Internal);
