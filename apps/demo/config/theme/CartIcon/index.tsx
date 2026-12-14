import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import CartIconView from "./view";
export type CartIconProps = WithLayout<{ label: string; showLabel: boolean }>;
const Internal: ComponentConfig<CartIconProps> = {
  label: "Cart Icon",
  fields: { label: { type: "text", label: "Label" }, showLabel: { type: "radio", label: "Show label", options: [{ label: "Yes", value: true }, { label: "No", value: false }] } },
  defaultProps: { label: "Cart", showLabel: false },
  render: (props) => <CartIconView {...props} />,
};
export const CartIcon = withLayout(Internal);
