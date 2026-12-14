import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import ProductGalleryView from "./view";
export type ProductGalleryProps = WithLayout<{ productHandle: string; fallbackImage: string }>;
const Internal: ComponentConfig<ProductGalleryProps> = {
  label: "Shopify Product Gallery",
  fields: { productHandle: { type: "text", label: "Product handle" }, fallbackImage: { type: "text", label: "Fallback image URL" } },
  defaultProps: { productHandle: "", fallbackImage: "" },
  render: (props) => <ProductGalleryView {...props} />,
};
export const ProductGallery = withLayout(Internal);
