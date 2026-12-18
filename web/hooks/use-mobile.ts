import { useSyncExternalStore } from "react";

const query = "(max-width: 767px)";

// Used by the ShadCN sidebar, which becomes a drawer on small screens.
export function useIsMobile() {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false, // on the server
  );
}
