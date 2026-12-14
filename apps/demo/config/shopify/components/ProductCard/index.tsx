
import React from "react";
import { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../../components/Layout";
import styles from "./styles.module.css";
import AddToCartView from "../AddToCart/view";

export type ProductCardProps = WithLayout<{
  imageUrl: string;
  title: string;
  description: string;
  price: string;
  compareAtPrice: string;
  badge: string;
  buttonLabel: string;
  imageAspectRatio: "1/1" | "4/5" | "3/4";
  variantId: string;
  productHandle: string;
  productUrl: string;
  syncKey: string;
}>;

const ProductCardInternal: ComponentConfig<ProductCardProps> = {
  label: "Shopify Product Card",

  fields: {
    imageUrl: {
      type: "text",
      label: "Product Image URL",
      placeholder: "https://example.com/product.jpg",
    },
    title: {
      type: "text",
      label: "Product Title",
      contentEditable: true,
    },
    description: {
      type: "textarea",
      label: "Product Description",
      contentEditable: true,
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
      placeholder: "Best Seller",
    },
    buttonLabel: {
      type: "text",
      label: "Button Label",
    },
    variantId: { type: "text", label: "Shopify Variant ID" },
    productHandle: { type: "text", label: "Product Handle (load first available variant)" },
    productUrl: { type: "text", label: "Product URL (fallback link)" },
    syncKey: { type: "text", label: "Variant Selector Sync Key" },
    imageAspectRatio: {
      type: "radio",
      label: "Image Aspect Ratio",
      options: [
        { label: "Square", value: "1/1" },
        { label: "Portrait 4:5", value: "4/5" },
        { label: "Portrait 3:4", value: "3/4" },
      ],
    },
  },

  defaultProps: {
    imageUrl: "",
    title: "Premium Product",
    description: "Discover our premium collection.",
    price: "₹1,499",
    compareAtPrice: "₹1,999",
    badge: "Best Seller",
    buttonLabel: "ADD TO CART",
    imageAspectRatio: "1/1",
    variantId: "",
    productHandle: "",
    productUrl: "",
    syncKey: "product-card",
  },

  render: ({
    imageUrl,
    title,
    description,
    price,
    compareAtPrice,
    badge,
    buttonLabel,
    imageAspectRatio,
    variantId,
    productHandle,
    productUrl,
    syncKey,
  }) => {
    return (
      <article className={styles.productCard}>
        <div
          className={styles.imageWrapper}
          style={{ aspectRatio: imageAspectRatio }}
        >
          {badge && (
            <span className={styles.badge}>
              {badge}
            </span>
          )}

          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className={styles.productImage}
            />
          ) : (
            <div className={styles.imagePlaceholder}>
              Product Image
            </div>
          )}
        </div>

        <div className={styles.productInfo}>
          <h3 className={styles.productTitle}>
            {title}
          </h3>

          {description && (
            <p className={styles.description}>
              {description}
            </p>
          )}

          <div className={styles.priceWrapper}>
            <span className={styles.price}>
              {price}
            </span>

            {compareAtPrice && (
              <span className={styles.comparePrice}>
                {compareAtPrice}
              </span>
            )}
          </div>

          {variantId || productHandle ? (
            <AddToCartView variantId={variantId} productHandle={productHandle} syncKey={syncKey} quantity={1} label={buttonLabel} />
          ) : productUrl ? (
            <a className={`${styles.addToCart} ${styles.productLink}`} href={productUrl}>{buttonLabel === "ADD TO CART" ? "VIEW PRODUCT" : buttonLabel}</a>
          ) : (
            <button type="button" className={styles.addToCart} disabled title="Add a Shopify variant ID, product handle or product URL to configure this action.">
              {buttonLabel}
            </button>
          )}
        </div>
      </article>
    );
  },
};

export const ProductCard = withLayout(ProductCardInternal);
