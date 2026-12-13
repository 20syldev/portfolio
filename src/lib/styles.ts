import { type CSSProperties, isValidElement, type ReactNode } from "react";

/**
 * Shared class list for inline prose links.
 *
 * Renders as a plain underlined link, then inverts into a rounded bubble on hover and on
 * keyboard focus. Negative margins cancel the horizontal padding so the bubble never shifts
 * the surrounding text, and `relative` lifts the link into the positioned paint layer so the
 * bubble covers the characters on both of its sides instead of only the one before it.
 *
 * A link wrapping inline code leaves the code chip untouched and drops its own padding
 * instead, so the bubble lands exactly on the chip the reader already sees. The nested
 * `<code>` only gives up its background on hover, which leaves the bubble a single solid box
 * with no second background inside it and no geometry change between the two states.
 *
 * The bubble colour reads from `--link-tint`, which {@link linkTint} sets per keyword.
 */
export const linkStyles = [
    "relative text-primary underline underline-offset-4",
    "-mx-1.5 px-1.5 py-0.5 rounded-sm transition-colors",
    "has-[code]:mx-0 has-[code]:p-0 has-[code]:rounded",
    "hover:[&_code]:bg-transparent focus-visible:[&_code]:bg-transparent",
    "hover:bg-[var(--link-tint,var(--color-primary))]",
    "hover:text-[var(--link-tint-fg,var(--color-primary-foreground))]",
    "hover:no-underline",
    "focus-visible:bg-[var(--link-tint,var(--color-primary))]",
    "focus-visible:text-[var(--link-tint-fg,var(--color-primary-foreground))]",
    "focus-visible:no-underline focus-visible:outline-none",
].join(" ");

/**
 * Signature violet, shared with the selection highlight and the sparkle trail.
 * Text colour for the tints that are too light to carry white, kept to the dark theme
 * where it still inverts the light link text.
 */
const own = "oklch(0.55 0.2 280)";
const ink = "light-dark(#fff, #101010)";

/**
 * Bubble colour per keyword, matched case-insensitively against the link label and its
 * hostname, so "TypeScript Handbook" is tinted wherever it points and a prose label such as
 * "la doc" still picks up its tint from `moxon.dev`.
 *
 * Matched in order, so the first entry wins for a link naming several ("Vue.js GitHub
 * Repository"). See {@link linkTint} for which of the label and the host is read first.
 * Every colour is the real brand colour: an approximation would not be recognised, and an
 * unrecognised tint is only noise. Names whose brand is neutral, such as GitHub and Next.js,
 * keep the default bubble on purpose.
 *
 * Foregrounds are picked from the measured WCAG contrast against each background, never
 * assumed: #42b883 and #17b8ce fail badly under white and need dark ink instead.
 *
 * Dark ink would not invert the already dark link text of the light theme, so those tints
 * resolve through `light-dark()` to a deeper shade of the same hue that carries white
 * (4.6:1), or to the brand's own dark variant when it has one, as PHP does.
 */
const tints: ReadonlyArray<readonly [keyword: string, color: string, ink: string]> = [
    ["sylvain.sh", own, "#fff"],
    ["@20syldev", own, "#fff"],
    ["moxon", "#fde68a", "#0f1115"],
    ["zenetys", "light-dark(#048192, #17b8ce)", ink],
    ["lyslab", "#c6e6a1", "#13291d"],
    ["typescript", "#3178c6", "#fff"],
    ["vue", "light-dark(#068658, #42b883)", ink],
    ["node", "#43853d", "#fff"],
    ["react", "#087ea4", "#fff"],
    ["php", "light-dark(#4f5b93, #777bb3)", ink],
    ["npm", "#cb3837", "#fff"],
    ["launchpad", "light-dark(#cf4519, #e95420)", ink],
    ["crates.io", "light-dark(#264323, #04da75)", ink],
];

/**
 * Flattens a React node to its text content.
 *
 * @param node - Node to read
 * @returns Concatenated text of the node and its descendants
 */
function textOf(node: ReactNode): string {
    if (typeof node === "string" || typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(textOf).join("");
    if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
    return "";
}

/**
 * Resolves the bubble tint for a link from the words it shows and the host it points at.
 *
 * An absolute link reads its host first (every npm package stays red whatever its scope), a
 * relative one its label first (a project name on `/projet/<id>`); the host is the fallback.
 *
 * @param label - Link content, plain text or React nodes
 * @param href - Link destination, an anchor or a missing value leaving the host empty
 * @returns Style object carrying the tint variables, or undefined for the neutral bubble
 */
export function linkTint(label: ReactNode, href?: string): CSSProperties | undefined {
    let host = "";
    if (href && !href.startsWith("#")) {
        try {
            host = new URL(href, "https://sylvain.sh").hostname;
        } catch {
            host = "";
        }
    }

    const find = (haystack: string) => tints.find(([keyword]) => haystack.includes(keyword));
    const absolute = /^[a-z][a-z\d+.-]*:/i.test(href ?? "");
    const match =
        (absolute && find(host)) || find(textOf(label).toLowerCase()) || find(host.toLowerCase());
    if (!match) return undefined;

    return { "--link-tint": match[1], "--link-tint-fg": match[2] } as CSSProperties;
}
