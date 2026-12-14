"use client";
import { useState } from "react";
import styles from "../../../widgets/widgets.module.css";
import { emitCollectionFilter } from "../../../../lib/collection-widget-events";
export default function CollectionFiltersView({ channel, placeholder, availabilityFilter }: { channel: string; placeholder: string; availabilityFilter: boolean }) {
  const [query, setQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const update = (nextQuery: string, nextAvailable: boolean) => emitCollectionFilter({ channel, query: nextQuery, availableOnly: nextAvailable });
  return <div className={styles.collectionTools}>
    <input aria-label="Search collection products" placeholder={placeholder} value={query} onChange={(event) => { setQuery(event.target.value); update(event.target.value, availableOnly); }} />
    {availabilityFilter && <label><input type="checkbox" checked={availableOnly} onChange={(event) => { setAvailableOnly(event.target.checked); update(query, event.target.checked); }} /> In stock only</label>}
  </div>;
}
