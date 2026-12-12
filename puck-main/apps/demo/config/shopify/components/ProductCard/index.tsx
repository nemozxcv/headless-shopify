
import React from "react";
import { ComponentConfig } from "@/core/types";
import styles from "./styles.module.css";

export type ProductCardProps = {
  imageUrl: string;
  title: string;
  description: string;
  price: string;
  compareAtPrice: string;
  badge: string;
  buttonLabel: string;
  imageAspectRatio: "1/1" | "4/5" | "3/4";
};

export const ProductCard: ComponentConfig<ProductCardProps> = {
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

          <button
            type="button"
            className={styles.addToCart}
          >
            {buttonLabel}
          </button>
        </div>
      </article>
    );
  },
};
