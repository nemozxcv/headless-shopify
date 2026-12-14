import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import CollectionSortView from "./view";
export type CollectionSortProps = WithLayout<{ channel: string; label: string }>;
const Internal: ComponentConfig<CollectionSortProps> = {
  label: "Collection Sorting",
  fields: { channel: { type: "text", label: "Control channel" }, label: { type: "text", label: "Label" } },
  defaultProps: { channel: "default", label: "Sort by" },
  render: (props) => <CollectionSortView {...props} />,
};
export const CollectionSort = withLayout(Internal);
