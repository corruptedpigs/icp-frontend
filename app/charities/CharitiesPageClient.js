"use client";

import { useCallback, useEffect, useState } from "react";
import NavbarWithConnectWallet from "../../ui/components/homepage/NewNavbar";
import CharityCard from "../components/CharityCard";
import { useTranslations } from "../components/LanguageContext";
import { fetchCharities } from "../utils/gameApi";

export default function CharitiesPageClient() {
  const { t } = useTranslations();
  const [state, setState] = useState({ status: "loading", data: null });

  const load = useCallback((signal) => {
    setState({ status: "loading", data: null });
    fetchCharities({ signal })
      .then((data) => setState({ status: "ready", data }))
      .catch((e) => {
        if (e?.name !== "AbortError") setState({ status: "error", data: null });
      });
  }, []);

  useEffect(() => {
    const c = new AbortController();
    load(c.signal);
    return () => c.abort();
  }, [load]);

  const { status, data } = state;
  const charities = data?.charities || [];

  return (
    <div className="min-h-screen" style={{ background: "hsl(270 59% 10%)" }}>
      <NavbarWithConnectWallet />
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-28">
        <h1 className="mb-4 font-display text-5xl tracking-wider text-white text-glow-pink">{t("charities.title")}</h1>
        <p className="mb-6 max-w-3xl text-sm leading-relaxed text-purple-200/70">{t("charities.intro")}</p>

        {data?.specimen === true && (
          <div role="status" className="mb-6 rounded-lg border border-yellow-400/50 bg-yellow-400/10 px-4 py-3 font-heading text-sm uppercase tracking-wider text-yellow-300">
            {t("charities.specimenBanner")}
          </div>
        )}

        {status === "loading" && <p className="text-purple-300/60">{t("charities.loading")}</p>}
        {status === "error" && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-pink-300">{t("charities.error")}</p>
            <button onClick={() => load()} className="font-heading text-xs uppercase tracking-wider text-primary hover:underline">
              {t("charities.retry")}
            </button>
          </div>
        )}
        {status === "ready" && charities.length === 0 && <p className="text-purple-300/60">{t("charities.empty")}</p>}
        {status === "ready" && charities.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {charities.map((c) => (
              <CharityCard key={c.id} charity={c} specimen={data.specimen === true} />
            ))}
          </div>
        )}

      </main>
    </div>
  );
}
