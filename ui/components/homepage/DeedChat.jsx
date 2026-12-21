"use client";

import { useState } from "react";
import { useTranslations } from "../../../app/components/LanguageContext";
import { useWallet } from "../../../app/context/WalletContext";

const shorten = (address) => `${address.slice(0, 6)}…${address.slice(-4)}`;

// Comments are held in memory only until the backend has an endpoint for them,
// so writing is switched off; set this to true once they are saved.
const CAN_COMMENT = false;

const DeedChat = ({ date }) => {
  const { t } = useTranslations();
  const { account, connectWallet, isConnecting } = useWallet();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [connectFailed, setConnectFailed] = useState(false);

  const dayMessages = messages.filter((message) => message.date === date);

  const connect = async () => {
    setConnectFailed(!(await connectWallet()));
  };

  const send = (event) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || !account) return;
    setMessages((list) => [...list, { id: list.length, date, author: account, body }]);
    setDraft("");
  };

  return (
    <div
      id="comunidade"
      data-reveal
      className="glass-card-gold flex scroll-mt-24 flex-col p-6 lg:order-1 lg:p-8"
    >
      <h3 className="text-center text-2xl uppercase">{t("manual.chatTitle")}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{t("manual.chatSubtitle")}</p>

      <ul aria-live="polite" className="mt-3 min-h-0 flex-1 basis-12 space-y-3 overflow-y-auto">
        {dayMessages.length === 0 && (
          <li className="text-sm text-muted-foreground">{t("manual.chatEmpty")}</li>
        )}
        {dayMessages.map((message) => (
          <li key={message.id} className="glass-card p-3">
            <span className="text-xs font-bold text-accent">{shorten(message.author)}</span>
            <p className="mt-1 whitespace-pre-line break-words text-sm">{message.body}</p>
          </li>
        ))}
      </ul>

      {CAN_COMMENT && (account ? (
        <form onSubmit={send} className="mt-4 flex gap-2">
          <input
            aria-label={t("manual.chatPlaceholder")}
            placeholder={t("manual.chatPlaceholder")}
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          <button
            type="submit"
            className="rounded-lg bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-foreground hover:bg-accent/90"
          >
            {t("manual.chatSend")}
          </button>
        </form>
      ) : (
        <div className="mt-4">
          <button
            type="button"
            onClick={connect}
            disabled={isConnecting}
            className="rounded-lg bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent-foreground hover:bg-accent/90 disabled:opacity-60"
          >
            {t("manual.chatConnect")}
          </button>
          {connectFailed && (
            <p role="alert" className="mt-2 text-sm text-red-400">{t("manual.chatConnectError")}</p>
          )}
        </div>
      ))}
    </div>
  );
};

export default DeedChat;
