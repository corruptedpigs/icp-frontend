// A panel beside the picture, as tall as the screen under the menu; on narrow
// windows it sits under the picture. The space at its foot clears the day and
// night switch. In full screen it slides out of sight, leaving a sliver that
// brings it back under the pointer.
const SidePanel = ({ right, children }) => (
  <aside
    className={`px-2 py-2 md:w-[var(--panel)] md:shrink-0 md:overflow-y-auto md:pb-16 md:group-data-[full=true]/room:fixed md:group-data-[full=true]/room:inset-y-0 md:group-data-[full=true]/room:z-10 md:group-data-[full=true]/room:bg-background/90 md:group-data-[full=true]/room:transition-transform md:group-data-[full=true]/room:hover:translate-x-0 md:group-data-[full=true]/room:focus-within:translate-x-0 ${right ? "md:order-3 md:group-data-[full=true]/room:right-0 md:group-data-[full=true]/room:translate-x-[calc(100%-0.75rem)]" : "md:order-1 md:group-data-[full=true]/room:left-0 md:group-data-[full=true]/room:-translate-x-[calc(100%-0.75rem)]"}`}
  >
    {children}
  </aside>
);

export default SidePanel;
