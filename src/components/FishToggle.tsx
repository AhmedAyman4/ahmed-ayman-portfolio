"use client";

import { Fish, FishOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setFishEnabled, useFishEnabled } from "@/lib/fishSetting";

export function FishToggle() {
  const enabled = useFishEnabled();
  const label = enabled ? "Hide swimming fish" : "Show swimming fish";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setFishEnabled(!enabled)}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className="relative bg-gray-100/40 dark:bg-gray-800/40 backdrop-blur-sm border border-gray-200/30 dark:border-gray-700/30 hover:bg-gray-200/50 dark:hover:bg-gray-700/60 hover:border-gray-300/40 dark:hover:border-gray-600/50 transition-all duration-100 rounded-full w-8 h-8"
    >
      {enabled ? (
        <Fish className="h-4 w-4 text-[#0d9488] dark:text-[#4de9d2]" />
      ) : (
        <FishOff className="h-4 w-4 opacity-60" />
      )}
    </Button>
  );
}
