import { useEffect, useState } from "react";

/**
 * Hook telling whether a media query matches, once the page is hydrated.
 * It starts false on the server and on the first client render so that both agree.
 *
 * @param query - Media query to watch.
 * @returns True while the query matches.
 */
export function useMedia(query: string) {
    const [matches, setMatches] = useState(false);

    useEffect(() => {
        const list = matchMedia(query);
        const sync = () => setMatches(list.matches);
        sync();
        list.addEventListener("change", sync);
        return () => list.removeEventListener("change", sync);
    }, [query]);

    return matches;
}
