import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Settings, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { currencies } from "../lib/currencies";

export function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [preferredCurrency, setPreferredCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("display_name, preferred_currency")
        .eq("user_id", user.id)
        .single();

      if (data) {
        setDisplayName(data.display_name || "");
        setPreferredCurrency(data.preferred_currency || "USD");
      }
      setLoading(false);
    })();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    try {
      const { error } = await supabase.from("profiles").upsert({
        user_id: user.id,
        display_name: displayName,
        preferred_currency: preferredCurrency,
      });

      if (error) throw error;
      toast.success("Settings saved!");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save settings";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-12 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-primary transition-colors font-display font-bold"
          >
            <ArrowLeft size={14} />
            Back
          </button>
          <div className="absolute left-1/2 -translate-x-1/2">
            <span className="font-display text-base font-black tracking-[0.15em] uppercase">
              COSTCAM
            </span>
          </div>
          <div />
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8"
        >
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold tracking-tight">
              SETTINGS
            </h1>
            <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase">
              Account & Preferences
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Account info */}
              <div className="volt-card p-5 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-secondary flex items-center justify-center">
                    <Settings size={20} className="text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {user?.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Signed in via email
                    </p>
                  </div>
                </div>
              </div>

              {/* Display name */}
              <div className="volt-card p-5 space-y-4">
                <label
                  htmlFor="displayName"
                  className="text-xs tracking-[0.15em] uppercase text-muted-foreground block"
                >
                  Display Name
                </label>
                <input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Preferred currency */}
              <div className="volt-card p-5 space-y-4">
                <label className="text-xs tracking-[0.15em] uppercase text-muted-foreground block">
                  Preferred Currency
                </label>
                <select
                  value={preferredCurrency}
                  onChange={(e) => setPreferredCurrency(e.target.value)}
                  className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.symbol} {c.label} ({c.code})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  Price estimates will be shown in this currency
                </p>
              </div>

              {/* Save */}
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full volt-bg hover:opacity-90 font-display text-xs tracking-[0.2em] uppercase font-bold h-11 flex items-center justify-center gap-2 text-primary-foreground transition-opacity disabled:opacity-50"
              >
                <Save size={14} />
                {saving ? "Saving..." : "Save Changes"}
              </button>

              {/* Sign out */}
              <button
                onClick={handleSignOut}
                className="w-full text-center text-xs text-muted-foreground hover:text-destructive transition-colors tracking-[0.15em] uppercase py-3"
              >
                Sign Out
              </button>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
