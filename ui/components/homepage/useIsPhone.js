"use client";

import { useSyncExternalStore } from "react";

// Phones get one long landing page instead of two views.
const QUERY = "(max-width: 767px)";

const subscribe = (onChange) => {
  const media = window.matchMedia?.(QUERY);
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
};

export const isPhone = () => Boolean(window.matchMedia?.(QUERY).matches);

export const useIsPhone = () => useSyncExternalStore(subscribe, isPhone, () => false);
