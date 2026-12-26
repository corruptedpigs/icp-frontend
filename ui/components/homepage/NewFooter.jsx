"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "../../../app/components/LanguageContext";
import { changeView } from "./ViewCurtain";
import { RotatingBadge } from "./RotatingBadge";
import GlossaryFooter from "./GlossaryFooter";
import CommunityJoin from "./CommunityJoin";
import { useIsPhone } from "./useIsPhone";

const NewFooter = () => {
  const { t, ready } = useTranslations();
  const pathname = usePathname();
  const phone = useIsPhone();
  if (!ready) return null;
  // Larger screens get the A to Z; phones keep the short footer below.
  if (!phone) return <GlossaryFooter />;

  // Back to the top of the main landing page.
  const goHome = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (changeView("/")) e.preventDefault();
  };

  return (
    <footer className="border-t border-border/60 bg-background py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 text-center">
        <Link href="/" onClick={goHome} aria-label="CPigs" className="rounded-full">
          <RotatingBadge size={72} />
        </Link>
        <p className="font-display text-lg uppercase text-primary">{t("footer.tagline")}</p>
        <CommunityJoin socialOnly />
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} CPigs. {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
};

export default NewFooter;
