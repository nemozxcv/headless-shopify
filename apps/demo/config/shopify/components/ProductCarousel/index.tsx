import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import ProductCarouselView from "./view";
export type ProductCarouselProps = WithLayout<{ storeDomain: string; collectionHandle: string; productLimit: number; heading: string; slidesToShow: number; autoplay: boolean; interval: number }>;
const Internal: ComponentConfig<ProductCarouselProps> = {
  label: "Shopify Product Carousel",
  fields: {
    storeDomain: { type: "text", label: "Store domain" }, collectionHandle: { type: "text", label: "Collection handle (optional)" }, productLimit: { type: "number", label: "Product limit", min: 1, max: 50 }, heading: { type: "text", label: "Heading" }, slidesToShow: { type: "number", label: "Slides per view", min: 1, max: 6 }, autoplay: { type: "radio", label: "Autoplay", options: [{ label: "Off", value: false }, { label: "On", value: true }] }, interval: { type: "number", label: "Autoplay interval (ms)", min: 2000, max: 15000 },
  },
  defaultProps: { storeDomain: "nemo-ps0etbwp.myshopify.com", collectionHandle: "", productLimit: 8, heading: "Featured products", slidesToShow: 4, autoplay: false, interval: 4500 },
  render: (props) => <ProductCarouselView {...props} />,
};
export const ProductCarousel = withLayout(Internal);
