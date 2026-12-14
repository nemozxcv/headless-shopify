import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import CollectionProductsView from "./view";
export type CollectionProductsProps = WithLayout<{ handle: string; channel: string; pageSize: number; columns: number; showPagination: boolean; heading: string }>;
const Internal: ComponentConfig<CollectionProductsProps> = { label: "Shopify Collection Products", fields: { handle: { type: "text", label: "Collection handle" }, channel: { type: "text", label: "Control channel (match filters/sort)" }, pageSize: { type: "number", label: "Products per page", min: 1, max: 50 }, columns: { type: "number", label: "Columns", min: 1, max: 6 }, showPagination: { type: "radio", label: "Show pagination", options: [{ label: "Yes", value: true }, { label: "No", value: false }] }, heading: { type: "text", label: "Heading" } }, defaultProps: { handle: "", channel: "default", pageSize: 12, columns: 4, showPagination: true, heading: "Collection products" }, render: (props) => <CollectionProductsView {...props}/> };
export const CollectionProducts = withLayout(Internal);
