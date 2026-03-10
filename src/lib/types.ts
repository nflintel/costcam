export interface Retailer {
  name: string;
  estimatedPrice: number;
  url?: string;
}

export interface AnalysisItem {
  name: string;
  description: string;
  condition: string;
  priceLow: number;
  priceHigh: number;
  sustainabilityScore: number;
  retailers: Retailer[];
}

export interface AnalysisResult {
  items: AnalysisItem[];
  totalLow: number;
  totalHigh: number;
  currency: string;
  summary: string;
}

export interface ScanHistoryEntry {
  id: string;
  preview: string;
  result: AnalysisResult;
  created_at: string;
}
