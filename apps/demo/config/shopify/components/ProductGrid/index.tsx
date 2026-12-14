
import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import ProductGridView from "./ProductGridView";

export type ProductGridItem = {
  imageUrl: string;
  title: string;
  description: string;
  price: string;
  compareAtPrice: string;
  badge: string;
  buttonLabel: string;
  variantId?: string;
  productUrl?: string;
};

export type ProductGridProps = WithLayout<{
  source: "manual" | "shopify";
  storeDomain: string;
  collectionHandle: string;
  productLimit: string;
  heading: string;
  subheading: string;
  columns: "2" | "3" | "4";
  gap: "small" | "medium" | "large";
  imageAspectRatio: "1/1" | "4/5" | "3/4";
  showDescription: "yes" | "no";
  showBadge: "yes" | "no";
  showButton: "yes" | "no";
  products: ProductGridItem[];
}>;

const ProductGridInternal: ComponentConfig<ProductGridProps> = {
  label: "Shopify Product Grid",

  fields: {
    source: {
      type: "radio",
      label: "Product Source",
      options: [
        { label: "Manual Products", value: "manual" },
        { label: "Live Shopify Products", value: "shopify" },
      ],
    },

    storeDomain: {
      type: "text",
      label: "Shopify Store Domain",
    },

    collectionHandle: {
      type: "text",
      label: "Collection Handle (Optional)",
    },

    productLimit: {
      type: "text",
      label: "Number of Products",
    },

    heading: {
      type: "text",
      label: "Section Heading",
    },

    subheading: {
      type: "textarea",
      label: "Section Description",
    },

    columns: {
      type: "radio",
      label: "Desktop Columns",
      options: [
        { label: "2 Columns", value: "2" },
        { label: "3 Columns", value: "3" },
        { label: "4 Columns", value: "4" },
      ],
    },

    gap: {
      type: "radio",
      label: "Product Spacing",
      options: [
        { label: "Small", value: "small" },
        { label: "Medium", value: "medium" },
        { label: "Large", value: "large" },
      ],
    },

    imageAspectRatio: {
      type: "radio",
      label: "Product Image Ratio",
      options: [
        { label: "Square 1:1", value: "1/1" },
        { label: "Portrait 4:5", value: "4/5" },
        { label: "Portrait 3:4", value: "3/4" },
      ],
    },

    showDescription: {
      type: "radio",
      label: "Show Description",
      options: [
        { label: "Yes", value: "yes" },
        { label: "No", value: "no" },
      ],
    },

    showBadge: {
      type: "radio",
      label: "Show Product Badges",
      options: [
        { label: "Yes", value: "yes" },
        { label: "No", value: "no" },
      ],
    },

    showButton: {
      type: "radio",
      label: "Show Product Button",
      options: [
        { label: "Yes", value: "yes" },
        { label: "No", value: "no" },
      ],
    },

    products: {
      type: "array",
      label: "Manual Products",

      arrayFields: {
        imageUrl: {
          type: "text",
          label: "Product Image URL",
        },
        title: {
          type: "text",
          label: "Product Title",
        },
        description: {
          type: "textarea",
          label: "Product Description",
        },
        price: {
          type: "text",
          label: "Product Price",
        },
        compareAtPrice: {
          type: "text",
          label: "Compare-at Price",
        },
        badge: {
          type: "text",
          label: "Product Badge",
        },
        buttonLabel: {
          type: "text",
          label: "Button Label",
        },
        variantId: {
          type: "text",
          label: "Shopify Variant ID (for Add to Cart)",
          placeholder: "gid://shopify/ProductVariant/...",
        },
        productUrl: {
          type: "text",
          label: "Product URL (fallback link)",
          placeholder: "https://example.com/products/product",
        },
      },

      defaultItemProps: {
        imageUrl: "",
        title: "New Product",
        description: "Product description goes here.",
        price: "₹999",
        compareAtPrice: "",
        badge: "",
        buttonLabel: "ADD TO CART",
        variantId: "",
        productUrl: "",
      },
    },
  },

  defaultProps: {
    source: "manual",
    storeDomain: "nemo-ps0etbwp.myshopify.com",
    collectionHandle: "",
    productLimit: "8",
    heading: "Our Collection",
    subheading: "Discover our latest products.",
    columns: "4",
    gap: "medium",
    imageAspectRatio: "1/1",
    showDescription: "yes",
    showBadge: "yes",
    showButton: "yes",

    products: [
      {
        imageUrl: "",
        title: "Premium Product One",
        description: "Discover our premium collection.",
        price: "₹1,499",
        compareAtPrice: "₹1,999",
        badge: "BEST SELLER",
        buttonLabel: "ADD TO CART",
        variantId: "",
        productUrl: "",
      },
      {
        imageUrl: "",
        title: "Premium Product Two",
        description: "Designed for everyday luxury.",
        price: "₹1,799",
        compareAtPrice: "",
        badge: "NEW",
        buttonLabel: "ADD TO CART",
        variantId: "",
        productUrl: "",
      },
      {
        imageUrl: "",
        title: "Premium Product Three",
        description: "Experience exceptional quality.",
        price: "₹2,499",
        compareAtPrice: "₹2,999",
        badge: "SALE",
        buttonLabel: "ADD TO CART",
        variantId: "",
        productUrl: "",
      },
      {
        imageUrl: "",
        title: "Premium Product Four",
        description: "Made with attention to detail.",
        price: "₹999",
        compareAtPrice: "",
        badge: "",
        buttonLabel: "ADD TO CART",
        variantId: "",
        productUrl: "",
      },
    ],
  },

  render: (props) => <ProductGridView {...props} />,
};

export const ProductGrid = withLayout(ProductGridInternal);
