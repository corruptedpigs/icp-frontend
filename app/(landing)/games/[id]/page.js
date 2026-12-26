import GamePageClient from "../../../games/[id]/GamePageClient";

export function generateStaticParams() {
  return [{ id: 'logic' }, { id: 'strength' }, { id: '3' }]
}

export default function Page() {
  return <GamePageClient />;
}
