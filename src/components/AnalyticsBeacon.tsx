"use client";

import { useEffect } from "react";

export default function AnalyticsBeacon({ eventType }: { eventType: string }) {
  useEffect(() => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType })
    });
  }, [eventType]);

  return null;
}
