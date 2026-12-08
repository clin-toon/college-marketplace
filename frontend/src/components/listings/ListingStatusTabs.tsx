import { cn } from "@/lib/cn";
import {
  STATUS_TABS,
  type StatusTab,
} from "@/features/my-listings/hooks/useListingStatusFilter";

interface ListingStatusTabsProps {
  value: StatusTab;
  onChange: (tab: StatusTab) => void;
  counts: Record<StatusTab, number>;
}

export function ListingStatusTabs({
  value,
  onChange,
  counts,
}: ListingStatusTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter listings by status"
      className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-white/[0.08] bg-white/[0.02] p-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    >
      {STATUS_TABS.map((tab) => {
        const isActive = tab.value === value;
        return (
          <button
            key={tab.value}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium transition-all duration-150",
              isActive
                ? "bg-white/[0.08] text-app-text shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                : "text-app-text-muted hover:text-app-text",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 font-mono text-[10.5px] transition-colors",
                isActive
                  ? "bg-cyan/15 text-cyan"
                  : "bg-white/[0.05] text-app-text-muted/70",
              )}
            >
              {counts[tab.value]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
