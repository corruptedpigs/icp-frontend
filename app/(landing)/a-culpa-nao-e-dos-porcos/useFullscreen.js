import { useEffect, useState } from "react";

// Whether the screen is all the page's, through the button of the menu or the
// browser's own full screen (F11).
const useFullscreen = () => {
  const [full, setFull] = useState(false);

  useEffect(() => {
    const media = window.matchMedia?.("(display-mode: fullscreen)");
    const update = () => setFull(Boolean(document.fullscreenElement || media?.matches));
    update();
    document.addEventListener("fullscreenchange", update);
    media?.addEventListener("change", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      media?.removeEventListener("change", update);
    };
  }, []);

  return full;
};

export default useFullscreen;
