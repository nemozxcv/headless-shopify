import "./styles.css";
import { designSystemCss } from "../lib/design-system";
import { getDesignSystem } from "../lib/design-system-store";

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const designSystem = await getDesignSystem();

  return (
    <html lang="en">
      <head>
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DATA_DOMAIN && (
          <script
            defer
            data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DATA_DOMAIN}
            src="https://plausible.io/js/plausible.js"
          />
        )}
        <style id="shopify-visual-os-global-design-system">
          {designSystemCss(designSystem)}
        </style>
      </head>
      <body>
        <div>{children}</div>
      </body>
    </html>
  );
}
