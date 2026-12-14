export type ShopifyWidgetImage = { url: string; altText?: string | null };
export type ShopifyWidgetVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: { amount: string; currencyCode: string };
  compareAtPrice?: { amount: string; currencyCode: string } | null;
  selectedOptions: Array<{ name: string; value: string }>;
};
export type ShopifyWidgetProduct = {
  id: string;
  title: string;
  description: string;
  handle: string;
  productUrl: string;
  imageUrl: string;
  imageAlt: string;
  price: string;
  compareAtPrice: string;
  priceAmount?: string;
  currencyCode?: string;
  vendor?: string;
  availableForSale?: boolean;
  images?: ShopifyWidgetImage[];
  variants?: ShopifyWidgetVariant[];
  options?: Array<{ name: string; values: string[] }>;
};
export type ShopifyWidgetCollection = {
  id: string;
  title: string;
  handle: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  url?: string;
};
