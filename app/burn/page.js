import { Suspense } from "react";
import BurnPageClient from "./BurnPageClient";

export const metadata = {
  title: "Burn | Corrupted Pigs",
  description: "Burn a Corrupted Pigs card to fund an association and power up the rest of your hand.",
};

export default function BurnPage() {
  return (
    <Suspense fallback={null}>
      <BurnPageClient />
    </Suspense>
  );
}
