"use client";
import { ShoppingBag } from "lucide-react";
export default function CartIconView({ label, showLabel }: { label: string; showLabel: boolean }) {
  return <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("visos:cart-open"))} aria-label="Open cart" style={{ display: "inline-flex", alignItems: "center", gap: 7, border: 0, background: "transparent", color: "inherit", cursor: "pointer", font: "inherit" }}><ShoppingBag size={18} />{showLabel && label}</button>;
}
