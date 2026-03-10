import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Settings } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { ImageCapture } from "../components/ImageCapture";
import { AnalysisResults } from "../components/AnalysisResults";
import { ScanHistory } from "../components/ScanHistory";
import type { AnalysisResult, ScanHistoryEntry } from "../lib/types";

export function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanHistoryEntry[]>([]);
  const [currency, setCurrency] = useState("USD");

  useEffect(() => {
    if (!user) return;

    // Load preferred currency from profile
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("preferred_currency")
        .eq("user_id", user.id)
        .single();
      if (data?.preferred_currency) {
        setCurrency(data.preferred_currency);
      }
    })();

    // Load scan history
    (async () => {
      const { data } = await supabase
        .from("scan_history")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) {
        setHistory(
          data.map((d) => ({
            id: d.id,
            preview: d.image_url || "",
            result: {
              items: d.items || [],
              totalLow: d.total_estimate_low || 0,
              totalHigh: d.total_estimate_high || 0,
              currency: d.currency || "USD",
              summary: "",
            },
            created_at: d.created_at,
          }))
        );
      }
    })();
  }, [user]);

  const saveScan = async (imagePreview: string, analysisResult: AnalysisResult) => {
    const id = crypto.randomUUID();
    const { error } = await supabase.from("scan_history").insert({
      id,
      user_id: user?.id,
      items: analysisResult.items,
      total_estimate_low: analysisResult.totalLow,
      total_estimate_high: analysisResult.totalHigh,
      currency: analysisResult.currency || currency,
      image_url: imagePreview.length < 500000 ? imagePreview : null,
    });
    if (error) console.error("Failed to save scan:", error);
  };

  const handleImageCaptured = useCallback(
    async (base64: string, imagePreview: string) => {
      setAnalyzing(true);
      setResult(null);
      setPreview(imagePreview);

      try {
        const { data, error } = await supabase.functions.invoke(
          "analyze-image",
          {
            body: { imageBase64: base64, currency },
          }
        );

        if (error) throw error;

        const analysisResult = data as AnalysisResult;
        setResult(analysisResult);
        saveScan(imagePreview, analysisResult);
      } catch (err: unknown) {
        console.error("Analysis error:", err);
        const message =
          err instanceof Error ? err.message : "Failed to analyze image. Please try again.";
        toast.error(message);
      } finally {
        setAnalyzing(false);
      }
    },
    [user, currency]
  );

  const handleCurrencyChange = useCallback(
    async (newCurrency: string) => {
      setCurrency(newCurrency);

      if (user) {
        await supabase
          .from("profiles")
          .update({ preferred_currency: newCurrency })
          .eq("user_id", user.id);
      }

      if (preview && result) {
        setAnalyzing(true);
        try {
          const base64 = preview.split(",")[1] || preview;
          const { data, error } = await supabase.functions.invoke(
            "analyze-image",
            {
              body: { imageBase64: base64, currency: newCurrency },
            }
          );
          if (error) throw error;
          const updatedResult = data as AnalysisResult;
          updatedResult.currency = newCurrency;
          setResult(updatedResult);
        } catch {
          setResult({ ...result, currency: newCurrency });
          toast.error("Couldn't re-estimate. Showing label change only.");
        } finally {
          setAnalyzing(false);
        }
      }
    },
    [user, preview, result]
  );

  const handleHistorySelect = (entry: ScanHistoryEntry) => {
    setResult(entry.result);
    setPreview(entry.preview);
  };

  const handleBack = () => {
    setResult(null);
    setPreview(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-12 flex items-center justify-between">
          {result ? (
            <button
              onClick={handleBack}
              className="flex items-center gap-1.5 text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-primary transition-colors font-display font-bold"
            >
              <ArrowLeft size={14} />
              Back
            </button>
          ) : (
            <div />
          )}
          <div className="absolute left-1/2 -translate-x-1/2">
            <span className="font-display text-base font-black tracking-[0.15em] uppercase">
              COSTCAM
            </span>
          </div>
          <button
            onClick={() => navigate("/profile")}
            className="text-muted-foreground hover:text-primary transition-colors"
            title="Settings"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto pb-20">
        {!result && (
          <div className="relative">
            <div className="relative pt-8 pb-6 px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3 text-center"
              >
                <h2 className="font-display text-4xl sm:text-5xl font-bold leading-none tracking-tight">
                  CAPTURE
                  <br />
                  THE <span className="volt-gradient">VALUE.</span>
                </h2>
                <p className="text-xs text-muted-foreground tracking-[0.3em] uppercase">
                  AI-Powered Instant Estimates
                </p>
              </motion.div>
            </div>
          </div>
        )}

        {!result && (
          <div className="px-4 pb-6">
            <ImageCapture
              onImageCaptured={handleImageCaptured}
              isAnalyzing={analyzing}
            />
          </div>
        )}

        {analyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center py-6"
          >
            <div className="flex items-center gap-3 volt-bg px-5 py-2.5">
              <div className="w-1.5 h-1.5 bg-primary-foreground animate-pulse" />
              <span className="font-display text-xs font-bold tracking-[0.3em] uppercase text-primary-foreground">
                {result ? "Updating" : "Analyzing"}
              </span>
            </div>
          </motion.div>
        )}

        {result && (
          <div className="px-4 relative">
            {analyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm"
              >
                <div className="flex items-center gap-3 volt-bg px-5 py-2.5">
                  <div className="w-1.5 h-1.5 bg-primary-foreground animate-pulse" />
                  <span className="font-display text-xs font-bold tracking-[0.3em] uppercase text-primary-foreground">
                    Updating
                  </span>
                </div>
              </motion.div>
            )}
            <AnalysisResults
              result={result}
              onCurrencyChange={handleCurrencyChange}
            />
          </div>
        )}

        {!result && !analyzing && (
          <div className="px-4 pt-4">
            <ScanHistory history={history} onSelect={handleHistorySelect} />
          </div>
        )}

        {!result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 px-4 pb-8 text-center"
          >
            <p className="text-[10px] text-muted-foreground/40 tracking-[0.5em] uppercase">
              Powered by AI Vision
            </p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
