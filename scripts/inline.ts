import * as fs from "fs";
import * as path from "path";

const outDir = path.resolve(process.argv[2] ?? path.join(process.cwd(), "out"));
const link = new RegExp(
    '<link rel="stylesheet" href="(/_next/static/[^"]+\\.css)" data-precedence="next"/>',
    "g"
);
const sheets = new Map<string, string>();

/**
 * Reads a stylesheet of the export and makes its font URLs absolute.
 * The files sit in /_next/static/chunks and point at ../media, which no longer resolves once the
 * rules live in a page.
 *
 * @param href - Public path of the stylesheet, e.g. /_next/static/chunks/abc.css
 * @returns The stylesheet text
 */
function sheet(href: string): string {
    let css = sheets.get(href);
    if (css === undefined) {
        css = fs
            .readFileSync(path.join(outDir, decodeURIComponent(href)), "utf8")
            .replace(/url\((["']?)\.\.\/media\//g, "url($1/_next/static/media/");
        if (css.includes("url(../") || css.includes("</style")) {
            throw new Error(`Error: ${href} cannot be inlined as it is`);
        }
        sheets.set(href, css);
    }
    return css;
}

/**
 * Lists the HTML pages of the export, leaving the assets folders out.
 *
 * @param dir - Folder to walk
 * @returns Absolute paths of the HTML files
 */
function pages(dir: string): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            return entry.name === "_next" || entry.name === "assets" ? [] : pages(file);
        }
        return entry.name.endsWith(".html") ? [file] : [];
    });
}

/**
 * Moves the stylesheets of the export into the pages, so that no request blocks the first paint.
 * Each link stays behind as a disabled placeholder: React finds it when it hydrates and does not
 * fetch the stylesheet again, nor add a preload for it. The styles close the head, after the
 * preloads and the scripts, so that the browser finds them before it has read the stylesheets.
 *
 * @returns Number of pages rewritten and of pages that already were
 */
function inline(): { count: number; done: number } {
    let count = 0;
    let done = 0;

    for (const file of pages(outDir)) {
        const html = fs.readFileSync(file, "utf8");
        if (html.includes("<style data-href=")) {
            done++;
            continue;
        }

        const blocks: string[] = [];
        const rest = html.replace(link, (_, href: string) => {
            blocks.push(
                `<style data-href="${href}" data-precedence="next">${sheet(href)}</style>` +
                    `<link rel="stylesheet" href="${href}" data-precedence="next" disabled=""/>`
            );
            return "";
        });
        if (blocks.length === 0) continue;
        if (!rest.includes("</head>")) throw new Error(`Error: ${file} has no head to fill`);

        const next = rest.replace("</head>", () => `${blocks.join("")}</head>`);

        const left = next.match(/<link rel="stylesheet"(?![^>]*disabled)[^>]*>/);
        if (left) throw new Error(`Error: ${file} keeps a blocking stylesheet: ${left[0]}`);

        fs.writeFileSync(file, next, "utf8");
        count++;
    }

    return { count, done };
}

const { count, done } = inline();
if (count + done === 0) {
    throw new Error("Error: no stylesheet link found in out/, the markup of next build changed");
}
console.log(`Inlined the stylesheets into ${count} pages, ${done} already were`);
