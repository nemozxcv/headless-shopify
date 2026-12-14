import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import CollectionGridView from "./view";
export type CollectionGridProps = WithLayout<{ limit: number; columns: number; heading: string }>;
const Internal: ComponentConfig<CollectionGridProps> = { label: "Shopify Collection Grid", fields: { limit: { type: "number", label: "Collection limit", min: 1, max: 30 }, columns: { type: "number", label: "Columns", min: 1, max: 6 }, heading: { type: "text", label: "Heading" } }, defaultProps: { limit: 6, columns: 3, heading: "Shop by collection" }, render: (props) => <CollectionGridView {...props}/> };
export const CollectionGrid = withLayout(Internal);
