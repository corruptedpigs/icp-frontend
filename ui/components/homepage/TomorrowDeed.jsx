"use client";

import { useState } from "react";
import { useTranslations } from "../../../app/components/LanguageContext";
import { useWallet } from "../../../app/context/WalletContext";

const buttonClass =
  "rounded-lg bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-foreground hover:bg-accent/90 disabled:opacity-60";

// Tips and tomorrow's message stand out in boxes, each with a shade of its own.
const boxClass = "rounded-lg border px-4 py-3 text-sm text-foreground";
const tipColors = [
  "border-[#fbbf24]/60 bg-[#fbbf24]/10",
  "border-[#fb7a3c]/60 bg-[#fb7a3c]/10",
  "border-[#f4509a]/60 bg-[#f4509a]/10",
];
const tomorrowColor = "border-[#a855f7]/60 bg-[#a855f7]/15";

// Placeholders until a backend or automation supplies the message.
// Proposals have nowhere to go until the backend has an endpoint for them, so
// the button is switched off; set this to true once they are sent.
const CAN_PROPOSE = false;

const TomorrowDeed = () => {
  const { t } = useTranslations();
  const { account, connectWallet, isConnecting } = useWallet();
  const [pick] = useState(() => Math.random());
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState(false);
  const [connectFailed, setConnectFailed] = useState(false);

  const messages = t("manual.inspirations");

  const propose = async () => {
    setSent(false);
    const connected = account || (await connectWallet());
    setConnectFailed(!connected);
    if (connected) setOpen(true);
  };

  const send = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setDraft("");
    setOpen(false);
    setSent(true);
  };

  return (
    <aside data-reveal className="glass-card-gold flex flex-col p-6 lg:order-3">
      {/* Placeholder tips, the same every day until each deed has its own. */}
      <h3 className="text-center text-2xl uppercase">{t("manual.tipsTitle")}</h3>
      <ul className="mt-3 space-y-2">
        {t("manual.tips").map((tip, i) => (
          <li key={tip} className={`${boxClass} ${tipColors[i % tipColors.length]}`}>{tip}</li>
        ))}
      </ul>

      <h3 className="mt-5 border-t border-border/60 pt-5 text-center text-2xl uppercase">{t("manual.tomorrowTitle")}</h3>
      <p className={`mt-3 text-center font-bold ${boxClass} ${tomorrowColor}`}>
        {messages[Math.floor(pick * messages.length)]}
      </p>

      {CAN_PROPOSE && (open && account ? (
        <form onSubmit={send} className="mt-6 space-y-3 lg:mt-auto">
          <textarea
            aria-label={t("manual.propose")}
            placeholder={t("manual.proposePlaceholder")}
            required
            autoFocus
            rows={3}
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          <div className="flex items-center gap-4">
            <button type="submit" className={buttonClass}>{t("manual.chatSend")}</button>
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted-foreground">
              {t("manual.cancel")}
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={propose} disabled={isConnecting} className={`mt-6 lg:mt-auto ${buttonClass}`}>
          {t("manual.propose")}
        </button>
      ))}

      {connectFailed && (
        <p role="alert" className="mt-2 text-sm text-red-400">{t("manual.chatConnectError")}</p>
      )}
      {sent && <p role="status" className="mt-2 text-sm text-muted-foreground">{t("manual.proposeDemo")}</p>}
    </aside>
  );
};

export default TomorrowDeed;
