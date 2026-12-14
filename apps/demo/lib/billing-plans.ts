export type BillingPlan = {
  key: string;
  name: string;
  description: string;
  monthlyPriceLabel: string;
  features: string[];
};

/** Display catalogue only. No payment is collected by this phase. */
export const billingPlans: BillingPlan[] = [
  { key: "free", name: "Free", description: "Explore the builder", monthlyPriceLabel: "₹0", features: ["Core editor", "One workspace", "Development publishing"] },
  { key: "starter", name: "Starter", description: "For independent merchants", monthlyPriceLabel: "Configure price", features: ["Storefront widgets", "Page revisions", "Basic collaboration"] },
  { key: "pro", name: "Pro", description: "For growing brands", monthlyPriceLabel: "Configure price", features: ["Advanced commerce", "Team roles", "Expanded limits"] },
  { key: "agency", name: "Agency", description: "For multi-client teams", monthlyPriceLabel: "Configure price", features: ["Multiple workspaces", "Client collaboration", "Agency workflows"] },
];
