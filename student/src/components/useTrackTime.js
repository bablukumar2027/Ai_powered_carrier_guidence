import { useEffect, useRef } from "react";


export default function useTrackTime() {
  const startRef = useRef(Date.now());

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // ⭐ NEW — Fetch userId
    const user = JSON.parse(localStorage.getItem("user"));
    const userId = user?._id || user?.id || user?.userId;

    const sendTime = () => {
      const now = Date.now();
      const seconds = Math.floor((now - startRef.current) / 1000);

      if (seconds < 2) return;

      const payload = new Blob(
        [
          JSON.stringify({
            userId,          // ⭐ NEW
            timeSpent: seconds
          })
        ],
        { type: "application/json" }
      );

      navigator.sendBeacon(
        "https://carrier-1-9qft.onrender.com/api/analytics/time-spent",
        payload
      );

      window.dispatchEvent(new Event("timeUpdated"));
      startRef.current = Date.now();
    };

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") sendTime();
    });

    window.addEventListener("beforeunload", sendTime);

    return () => {
      sendTime();
      window.removeEventListener("beforeunload", sendTime);
    };
  }, []);
}

      