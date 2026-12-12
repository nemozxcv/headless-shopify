
"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { ProductGridProps, ProductGridItem } from "./index";
import styles from "./styles.module.css";

type ShopifyProduct = ProductGridItem & {
  id: string;
  productUrl: string;
};

type DisplayProduct = ProductGridItem | ShopifyProduct;

type ApiResponse = {
  products?: ShopifyProduct[];
  error?: string;
};

function isShopifyProduct(
  product: DisplayProduct
): product is ShopifyProduct {
  return (
    "id" in product &&
    typeof product.id === "string" &&
    "productUrl" in product &&
    typeof product.productUrl === "string"
  );
}

export default function ProductGridView(props: ProductGridProps) {
  const {
    source = "manual",
    storeDomain = "",
    collectionHandle = "",
    productLimit = "8",
    heading,
    subheading,
    columns = "4",
    gap = "medium",
    imageAspectRatio = "1/1",
    showDescription = "yes",
    showBadge = "yes",
    showButton = "yes",
    products = [],
  } = props;

  const [shopifyProducts, setShopifyProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (source !== "shopify") {
      setShopifyProducts([]);
      setError("");
      setLoading(false);
      return;
    }

    const domain = storeDomain
      .trim()
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "");

    if (!domain) {
      setError("Enter your Shopify store domain in the component settings.");
      setShopifyProducts([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          storeDomain: domain,
          limit: String(productLimit || "8"),
        });

        if (collectionHandle.trim()) {
          params.set("collection", collectionHandle.trim());
        }

        const response = await fetch(
          `/api/shopify/products?${params.toString()}`,
          { signal: controller.signal }
        );

        const data: ApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load Shopify products."
          );
        }

        setShopifyProducts(data.products || []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading products."
        );

        setShopifyProducts([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => controller.abort();
  }, [source, storeDomain, collectionHandle, productLimit]);

  const visibleProducts: DisplayProduct[] =
    source === "shopify" ? shopifyProducts : products;

  const gridStyle = {
    "--grid-columns": columns,
  } as CSSProperties;

  return (
    <section className={styles.productSection}>
      {(heading || subheading) && (
        <header className={styles.sectionHeader}>
          {heading && (
            <h2 className={styles.sectionTitle}>{heading}</h2>
          )}

          {subheading && (
            <p className={styles.sectionDescription}>{subheading}</p>
          )}
        </header>
      )}

      {source === "shopify" && loading && (
        <p className={styles.statusMessage}>
          Loading Shopify products...
        </p>
      )}

      {source === "shopify" && error && (
        <p className={styles.errorMessage}>{error}</p>
      )}

      {source === "shopify" &&
        !loading &&
        !error &&
        visibleProducts.length === 0 && (
          <p className={styles.statusMessage}>
            No products found. Check your Shopify storefront permissions,
            product availability and collection handle.
          </p>
        )}

      {visibleProducts.length > 0 && (
        <div
          className={`${styles.productGrid} ${styles[`gap_${gap}`]}`}
          style={gridStyle}
        >
          {visibleProducts.map((product, index) => {
            // Keep the actual narrowed product, not just a boolean.
            const shopifyProduct = isShopifyProduct(product)
              ? product
              : null;

            return (
              <article
                className={styles.productCard}
                key={shopifyProduct?.id ?? index}
              >
                <div
                  className={styles.imageWrapper}
                  style={{ aspectRatio: imageAspectRatio }}
                >
                  {showBadge === "yes" && product.badge && (
                    <span className={styles.badge}>
                      {product.badge}
                    </span>
                  )}

                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.title || "Product"}
                      className={styles.productImage}
                      loading="lazy"
                    />
                  ) : (
                    <div className={styles.imagePlaceholder}>
                      Product Image
                    </div>
                  )}
                </div>

                <div className={styles.productInfo}>
                  <h3 className={styles.productTitle}>
                    {product.title}
                  </h3>

                  {showDescription === "yes" &&
                    product.description && (
                      <p className={styles.productDescription}>
                        {product.description}
                      </p>
                    )}

                  <div className={styles.priceWrapper}>
                    <span className={styles.price}>
                      {product.price}
                    </span>

                    {product.compareAtPrice && (
                      <span className={styles.comparePrice}>
                        {product.compareAtPrice}
                      </span>
                    )}
                  </div>

                  {showButton === "yes" &&
                    (shopifyProduct ? (
                      <a
                        href={shopifyProduct.productUrl}
                        className={`${styles.addToCart} ${styles.productLink}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        VIEW PRODUCT
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={styles.addToCart}
                      >
                        {product.buttonLabel || "ADD TO CART"}
                      </button>
                    ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
