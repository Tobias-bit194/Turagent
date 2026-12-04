import CustomerShell from "@/features/layout/CustomerShell";
import { ResourceStatus } from "@/features/catalog/CatalogStatus";
export default function Loading() {
  return <CustomerShell section="booking"><ResourceStatus loading error={false} /></CustomerShell>;
}
