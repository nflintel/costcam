import { motion } from "framer-motion";
import { Leaf, ShoppingBag, ExternalLink } from "lucide-react";
import type { AnalysisResult } from "../lib/types";
import { formatPrice } from "../lib/currencies";

function conditionBadge(condition: string) {
  const lower = condition.toLowerCase();
  if (lower.includes("new") || lower.includes("mint")) {
    return { label: "New", cls: "bg-primary/20 text-primary border border-primary/30" };
  }
  if (lower.includes("good") || lower.includes("excellent")) {
    return { label: "Good", cls: "bg-green-500/20 text-green-400 border border-green-500/30" };
  }
  if (lower.includes("fair")) {
    return { label: "Fair", cls: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" };
  }
  return { label: condition, cls: "bg-muted text-muted-foreground border border-border" };
}

function sustainabilityPercent(score: number): number {
  return Math.min(100, Math.max(0, score * 10));
}

interface AnalysisResultsProps {
  result: AnalysisResult;
  onCurrencyChange: (currency: string) => void;
}

export function AnalysisResults({ result, onCurrencyChange }: AnalysisResultsProps) {
  const currency = result.currency || "USD";

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs tracking-widest uppercase text-muted-foreground">
              Total Estimate
            </p>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold text-foreground">
                {formatPrice(result.totalLow, currency)}
              </span>
              <span className="text-muted-foreground">—</span>
              <span className="font-display text-4xl font-bold text-foreground">
                {formatPrice(result.totalHigh, currency)}
              </span>
            </div>
          </div>
          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
            className="bg-background border border-border px-3 py-1.5 text-xs font-display font-bold tracking-wider uppercase text-foreground focus:outline-none focus:border-primary"
          >
            {["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF", "CNY", "INR", "MXN", "BRL", "KRW"].map(
              (c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              )
            )}
          </select>
        </div>
        <p className="text-[10px] tracking-widest uppercase text-muted-foreground">
          {result.items.length} {result.items.length === 1 ? "item" : "items"} identified
        </p>
      </motion.div>

      <div className="divide-y divide-border">
        {result.items.map((item, idx) => {
          const badge = conditionBadge(item.condition);
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 0.3 + idx * 0.1,
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="py-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-display text-xs text-muted-foreground tracking-[0.2em]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-display text-xl font-bold text-foreground tracking-tight">
                      {item.name}
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground ml-8">
                    {item.description}
                  </p>
                </div>
                <span className={`px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>

              <div className="flex items-baseline gap-4 ml-8">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-foreground">
                    {formatPrice(item.priceLow, currency)}
                  </span>
                  <span className="text-muted-foreground text-sm">—</span>
                  <span className="font-display text-3xl font-bold text-foreground">
                    {formatPrice(item.priceHigh, currency)}
                  </span>
                </div>
                <span className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground border border-border px-2 py-0.5">
                  {item.condition}
                </span>
              </div>

              {item.retailers?.length > 0 && (
                <div className="ml-8 space-y-2">
                  <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground flex items-center gap-1">
                    <ShoppingBag size={10} /> Where to Buy
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.retailers.map((retailer, rIdx) => (
                      <div
                        key={rIdx}
                        className="group flex items-center gap-2 bg-card border border-border px-3 py-2 hover:border-primary/40 transition-colors cursor-pointer"
                      >
                        <span className="text-xs text-muted-foreground">
                          {retailer.name}
                        </span>
                        <span className="text-xs font-display font-bold text-foreground">
                          {formatPrice(retailer.estimatedPrice, currency)}
                        </span>
                        <ExternalLink
                          size={10}
                          className="text-muted-foreground group-hover:text-primary transition-colors"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="ml-8 flex items-center gap-3">
                <Leaf size={12} className="text-primary flex-shrink-0" />
                <div className="flex-1 h-1 bg-border overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${sustainabilityPercent(item.sustainabilityScore)}%`,
                    }}
                    transition={{
                      delay: 0.5 + idx * 0.1,
                      duration: 0.8,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full bg-primary"
                  />
                </div>
                <span className="text-xs font-display font-bold volt-text">
                  {item.sustainabilityScore}/10
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
