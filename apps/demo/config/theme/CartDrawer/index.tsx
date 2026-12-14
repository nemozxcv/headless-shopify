import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import CartDrawerView from "./view";
export type CartDrawerProps = WithLayout<{ title: string; checkoutLabel: string }>;
const Internal: ComponentConfig<CartDrawerProps> = { label: "Cart Drawer", fields: { title: { type: "text", label: "Drawer title" }, checkoutLabel: { type: "text", label: "Checkout button" } }, defaultProps: { title: "Your cart", checkoutLabel: "Continue to checkout" }, render: (props) => <CartDrawerView {...props}/> };
export const CartDrawer = withLayout(Internal);
