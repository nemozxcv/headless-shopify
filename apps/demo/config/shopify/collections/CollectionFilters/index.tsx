import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import CollectionFiltersView from "./view";
export type CollectionFiltersProps = WithLayout<{ channel: string; placeholder: string; availabilityFilter: boolean }>;
const Internal: ComponentConfig<CollectionFiltersProps> = {
  label: "Collection Filters",
  fields: {
    channel: { type: "text", label: "Control channel" },
    placeholder: { type: "text", label: "Search placeholder" },
    availabilityFilter: { type: "radio", label: "Show availability filter", options: [{ label: "Yes", value: true }, { label: "No", value: false }] },
  },
  defaultProps: { channel: "default", placeholder: "Search products…", availabilityFilter: true },
  render: (props) => <CollectionFiltersView {...props} />,
};
export const CollectionFilters = withLayout(Internal);
