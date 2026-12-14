import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import CollectionBannerView from "./view";
export type CollectionBannerProps = WithLayout<{ handle: string; fallbackTitle: string; overlayOpacity: number; ctaLabel: string }>;
const Internal: ComponentConfig<CollectionBannerProps> = { label: "Shopify Collection Banner", fields: { handle: { type: "text", label: "Collection handle" }, fallbackTitle: { type: "text", label: "Fallback title" }, overlayOpacity: { type: "number", label: "Image overlay (0–1)", min: 0, max: 1, step: .05 }, ctaLabel: { type: "text", label: "Button label" } }, defaultProps: { handle: "", fallbackTitle: "Explore the collection", overlayOpacity: .45, ctaLabel: "Shop collection" }, render: (props) => <CollectionBannerView {...props}/> };
export const CollectionBanner = withLayout(Internal);
