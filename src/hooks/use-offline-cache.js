"use client";

import { useEffect, useState } from "react";

const CACHE_PREFIX = "hive_cache_";
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes

function getCacheKey(key) {
  return CACHE_PREFIX + key;
}

export function writeCache(key, data) {
  try {
    const entry = { data, timestamp: Date.now() };
    localStorage.setItem(getCacheKey(key), JSON.stringify(entry));
  } catch { /* storage full or unavailable */ }
}

export function readCache(key) {
  try {
    const raw = localStorage.getItem(getCacheKey(key));
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (Date.now() - entry.timestamp > CACHE_TTL) {
      localStorage.removeItem(getCacheKey(key));
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export function clearCache(key) {
  try {
    if (key) {
      localStorage.removeItem(getCacheKey(key));
    } else {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(CACHE_PREFIX))
        .forEach((k) => localStorage.removeItem(k));
    }
  } catch { /* unavailable */ }
}

export function useOfflineCache(key, serverData) {
  const [data, setData] = useState(serverData);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    if (serverData != null) {
      writeCache(key, serverData);
      setData(serverData);
      return;
    }

    const cached = readCache(key);
    if (cached) setData(cached);
  }, [key, serverData]);

  useEffect(() => {
    function handleOffline() { setIsOffline(true); }
    function handleOnline() { setIsOffline(false); }

    setIsOffline(!navigator.onLine);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  return { data, isOffline };
}
