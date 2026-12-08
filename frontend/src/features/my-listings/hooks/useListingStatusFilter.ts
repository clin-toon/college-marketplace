import { useMemo, useState } from "react";
import type { Listing, ListingStatus } from "@/types/listing";

export type StatusTab = "all" | "active" | "archived" | "sold";

/**
 * `statuses: null` means "no filtering". Reserved listings are still live,
 * so they're grouped under Active rather than disappearing from every tab
 * except All.
 */
export const STATUS_TABS: {
  value: StatusTab;
  label: string;
  statuses: ListingStatus[] | null;
}[] = [
  { value: "all", label: "All", statuses: null },
  { value: "active", label: "Active", statuses: ["active", "reserved"] },
  { value: "archived", label: "Archived", statuses: ["archived"] },
  { value: "sold", label: "Sold", statuses: ["sold"] },
];

function matchesTab(listing: Listing, statuses: ListingStatus[] | null) {
  return statuses === null || statuses.includes(listing.status);
}

export function useListingStatusFilter(listings: Listing[]) {
  const [activeTab, setActiveTab] = useState<StatusTab>("all");

  const counts = useMemo(() => {
    const result = {} as Record<StatusTab, number>;
    for (const tab of STATUS_TABS) {
      result[tab.value] = listings.filter((l) =>
        matchesTab(l, tab.statuses),
      ).length;
    }
    return result;
  }, [listings]);

  const filtered = useMemo(() => {
    const tab = STATUS_TABS.find((t) => t.value === activeTab);
    return tab ? listings.filter((l) => matchesTab(l, tab.statuses)) : listings;
  }, [listings, activeTab]);

  return { activeTab, setActiveTab, counts, filtered };
}
