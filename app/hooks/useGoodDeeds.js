"use client";

import { useCallback, useEffect, useState } from 'react';
import { fetchGoodDeeds } from '../utils/gameApi';

/**
 * Published good deeds from the backend, as `{ [date]: { image, text } }`.
 * Nothing is requested until `lang` is known.
 */
export function useGoodDeeds(lang) {
  const [deeds, setDeeds] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!lang) return;
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchGoodDeeds(lang, { signal: controller.signal })
      .then(({ good_deeds }) => {
        if (controller.signal.aborted) return;
        setDeeds(Object.fromEntries(
          good_deeds.map(deed => [deed.date, { image: deed.image_url, text: deed.text }])
        ));
      })
      .catch(err => {
        if (controller.signal.aborted) return;
        console.error('Error fetching good deeds:', err);
        setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [lang, attempt]);

  const retry = useCallback(() => setAttempt(n => n + 1), []);

  return { deeds, isLoading, error, retry };
}
