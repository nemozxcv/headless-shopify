export type CollectionFilterState = { channel: string; query?: string; availableOnly?: boolean };
export type CollectionSortState = { channel: string; sort: string };

export function emitCollectionFilter(detail: CollectionFilterState) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("visos:collection-filter", { detail }));
}
export function emitCollectionSort(detail: CollectionSortState) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("visos:collection-sort", { detail }));
}
