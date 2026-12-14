"use client";
import styles from "../../../widgets/widgets.module.css";
import { emitCollectionSort } from "../../../../lib/collection-widget-events";
export default function CollectionSortView({ channel, label }: { channel: string; label: string }) {
  return <div className={styles.collectionTools}><label>{label}<select defaultValue="best" onChange={(event) => emitCollectionSort({ channel, sort: event.target.value })}>
    <option value="best">Featured</option><option value="title">Alphabetically, A–Z</option><option value="title-desc">Alphabetically, Z–A</option><option value="price">Price, low to high</option><option value="price-desc">Price, high to low</option><option value="newest">Newest</option>
  </select></label></div>;
}
