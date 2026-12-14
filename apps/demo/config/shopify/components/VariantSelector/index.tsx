import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import VariantSelectorView from "./view";
export type VariantSelectorProps = WithLayout<{ productHandle: string; syncKey: string; showPrice: boolean }>;
const Internal: ComponentConfig<VariantSelectorProps> = {
  label: "Shopify Variant Selector",
  fields: { productHandle: { type: "text", label: "Product handle" }, syncKey: { type: "text", label: "Sync key (match Add to Cart)" }, showPrice: { type: "radio", label: "Show selected price", options: [{ label: "Yes", value: true }, { label: "No", value: false }] } },
  defaultProps: { productHandle: "", syncKey: "product", showPrice: true },
  render: (props) => <VariantSelectorView {...props} />,
};
export const VariantSelector = withLayout(Internal);
