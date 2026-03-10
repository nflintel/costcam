import { Clock } from "lucide-react";
import type { ScanHistoryEntry } from "../lib/types";
import { formatPrice } from "../lib/currencies";

interface ScanHistoryProps {
  history: ScanHistoryEntry[];
  onSelect: (entry: ScanHistoryEntry) => void;
}

export function ScanHistory({ history, onSelect }: ScanHistoryProps) {
  if (history.length === 0) return null;

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-bold tracking-[0.3em] uppercase text-muted-foreground flex items-center gap-2">
          <Clock size={12} />
          History
        </h2>
        <span className="text-[10px] text-muted-foreground tracking-widest uppercase">
          {history.length} scans
        </span>
      </div>
      <div className="space-y-px">
        {history.map((entry, idx) => {
          const currency = entry.result.currency || "USD";
          return (
            <button
              key={entry.id || idx}
              onClick={() => onSelect(entry)}
              className="w-full flex items-center gap-4 p-3 bg-card border border-border hover:border-primary/40 transition-colors text-left"
            >
              {entry.preview && (
                <img
                  src={entry.preview}
                  alt="Scan preview"
                  className="w-12 h-12 object-cover flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-display font-bold text-foreground truncate">
                  {entry.result.items.length}{" "}
                  {entry.result.items.length === 1 ? "item" : "items"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {formatPrice(entry.result.totalLow, currency)} —{" "}
                  {formatPrice(entry.result.totalHigh, currency)}
                </p>
              </div>
              <span className="text-[10px] text-muted-foreground">
                {new Date(entry.created_at).toLocaleDateString()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
