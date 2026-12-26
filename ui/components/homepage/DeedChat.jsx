"use client";

import { useState } from "react";
import { MessagesSquare, SendHorizontal } from "lucide-react";
import { useTranslations } from "../../../app/components/LanguageContext";
import { useWallet } from "../../../app/context/WalletContext";

const shorten = (address) => `${address.slice(0, 6)}…${address.slice(-4)}`;

// Comments are held in memory only until the backend has an endpoint for them,
// so writing is switched off; set this to true once they are saved.
const CAN_COMMENT = false;

// Until then the chat shows an invented conversation, marked as an example.
const EXAMPLE = [
  { id: "a", author: "Trufa", text: "first", time: "09:12", color: "text-[#c084fc]" },
  { id: "b", author: "Bolota", text: "second", time: "09:20", color: "text-[#22d3ee]" },
  { id: "c", text: "mine", time: "09:31", mine: true, color: "text-accent" },
  { id: "d", author: "Lã Tonta", text: "third", time: "09:34", color: "text-[#f472b6]" },
];

const Line = ({ author, time, color, body }) => (
  <li className="break-words text-sm leading-relaxed">
    <span className={`font-bold ${color}`}>{author}:</span>{" "}
    <span className="whitespace-pre-line">{body}</span>
    {time && <span className="ml-2 text-[10px] text-muted-foreground">{time}</span>}
  </li>
);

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
      <h3 className="flex items-center justify-center gap-2 text-2xl uppercase">
        <MessagesSquare aria-hidden="true" className="size-6 text-accent" />
        {t("manual.chatTitle")}
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">{t("manual.chatSubtitle")}</p>

      {/* The conversation is plain running text, the newest message at the foot
          (the column runs backwards so that it opens there, so the list comes first). */}
      <div className="mt-3 flex min-h-0 flex-1 basis-64 flex-col-reverse overflow-y-auto border-t border-border/60 pr-1 pt-3">
        <ul aria-live="polite" className="space-y-2">
          {!CAN_COMMENT &&
            EXAMPLE.map((message) => (
              <Line key={message.id} {...message} author={message.mine ? t("manual.chatYou") : message.author} body={t(`manual.chatExamples.${message.text}`)} />
            ))}
          {CAN_COMMENT && dayMessages.length === 0 && (
            <li className="text-center text-sm text-muted-foreground">{t("manual.chatEmpty")}</li>
          )}
          {dayMessages.map((message) => (
            <Line key={message.id} author={shorten(message.author)} color="text-accent" body={message.body} />
          ))}
        </ul>
        {!CAN_COMMENT && (
          <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {t("manual.chatExample")}
          </p>
        )}
      </div>

      {/* The message box of the mockup: it can be seen but not used yet. */}
      {!CAN_COMMENT && (
        <div className="mt-3 flex items-center gap-2">
          <input
            disabled
            aria-label={t("manual.chatPlaceholder")}
            placeholder={t("manual.chatPlaceholder")}
            className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm text-foreground"
          />
          <button
            type="button"
            disabled
            aria-label={t("manual.chatSend")}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"
          >
            <SendHorizontal className="size-4" />
          </button>
        </div>
      )}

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
