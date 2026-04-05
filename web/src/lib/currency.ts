import { APP_CONFIG } from "@/lib/app-config";

const formatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: APP_CONFIG.currencyCode,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number) {
  return formatter.format(value);
}
