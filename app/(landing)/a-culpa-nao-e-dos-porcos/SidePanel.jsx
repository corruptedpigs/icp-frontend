// A panel floating over one margin of the picture; on narrow windows it sits
// under it. It starts as far down as the page scrolls to reach the foot of the
// picture (its height plus the menu, less the window), so the menu never hides it.
const SidePanel = ({ right, children }) => (
  <aside
    className={`px-2 py-2 md:absolute md:top-[var(--top)] md:max-h-[calc(100%-var(--top)-0.5rem)] md:[--top:max(0.5rem,calc(56.3vw+5.25rem-100svh))] md:w-[14.4%] md:min-w-[11rem] md:overflow-y-auto md:rounded-xl md:border md:border-border md:bg-background/30 md:backdrop-blur-[6px] ${right ? "md:right-2" : "md:left-2"}`}
  >
    {children}
  </aside>
);

export default SidePanel;
