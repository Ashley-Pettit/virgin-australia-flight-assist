import { useEffect, useState } from "react";
import { X } from "lucide-react";

const KEY = "va-demo-banner-dismissed-v1";

export function DemoBanner() {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    setHidden(window.sessionStorage.getItem(KEY) === "1");
  }, []);

  if (hidden) return null;

  return (
    <div className="relative z-50 flex items-center justify-center gap-3 bg-foreground px-4 py-2 text-center text-xs font-medium text-background">
      <span className="hidden sm:inline rounded-sm bg-primary px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-primary-foreground">
        Demo
      </span>
      <span>
        This is a demo. Wattlebird Airways is a made-up airline, and every flight, booking and voucher here is pretend.
      </span>
      <button
        onClick={() => {
          window.sessionStorage.setItem(KEY, "1");
          setHidden(true);
        }}
        aria-label="Dismiss banner"
        className="ml-2 rounded p-1 text-background/70 transition hover:bg-background/10 hover:text-background"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
