import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";

// Settings of the site, the only part to change when the script is copied to another site
const host = "sylvain.sh";
const key = "29edb98b67f16babfb7968cf1780a1ef";
const endpoint = "https://api.indexnow.org/indexnow";

const outDir = path.resolve(process.argv[3] ?? path.join(process.cwd(), "out"));
const manifestName = "indexnow.json";
const origin = `https://${host}`;

interface Manifest {
    commit: string;
    pages: Record<string, string>;
    changed: string[];
}

/**
 * Reads the addresses listed in the sitemap of the export.
 *
 * @returns The absolute addresses of the pages of the site
 */
function sitemapUrls(): string[] {
    const xml = fs.readFileSync(path.join(outDir, "sitemap.xml"), "utf8");
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

/**
 * Hashes what a search engine reads in a page: the title, the meta tags, the links that name its
 * language versions and the text of the body. Scripts, styles, the hashes of the bundles and the
 * class names change with every build or restyle and are left out, so only a real edit changes
 * the hash.
 *
 * @param file - Path of the HTML file of the page
 * @returns The SHA-256 hash of the readable content
 */
function hashOf(file: string): string {
    const html = fs
        .readFileSync(file, "utf8")
        .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, " ")
        .replace(/<link rel="(?!canonical|alternate)[^>]*>/g, " ")
        .replace(/<meta name="next-size-adjust"[^>]*>/g, " ")
        .replace(/ class="[^"]*"/g, "")
        .replace(/\s+/g, " ");
    return crypto.createHash("sha256").update(html).digest("hex");
}

/**
 * Finds the HTML file of a page of the export.
 *
 * @param url - Absolute address of the page
 * @returns The path of the file, or undefined when the export has none
 */
function fileOf(url: string): string | undefined {
    const pathname = decodeURIComponent(new URL(url).pathname);
    const file = path.join(outDir, pathname.endsWith("/") ? pathname + "index.html" : pathname);
    return fs.existsSync(file) ? file : undefined;
}

/**
 * Reads the manifest of the site as it is published.
 *
 * @returns The manifest, or undefined when there is none yet or it cannot be read
 */
async function published(): Promise<Manifest | undefined> {
    try {
        const response = await fetch(`${origin}/${manifestName}?${Date.now()}`, {
            signal: AbortSignal.timeout(15000),
        });
        return response.ok ? ((await response.json()) as Manifest) : undefined;
    } catch {
        return undefined;
    }
}

/**
 * Compares the pages of the export with the published ones and writes the manifest of the new
 * version, with the addresses that changed or appeared. The manifest is deployed with the site,
 * so the next run compares against it. The key file that IndexNow reads to check the ownership of
 * the site is written next to it.
 */
async function plan(): Promise<void> {
    const previous = (await published())?.pages ?? {};
    const pages: Record<string, string> = {};
    for (const url of sitemapUrls()) {
        const file = fileOf(url);
        if (file) pages[url] = hashOf(file);
    }
    const changed = Object.keys(pages).filter((url) => pages[url] !== previous[url]);
    const removed = Object.keys(previous).filter((url) => !(url in pages));
    const manifest: Manifest = {
        commit: process.env.GITHUB_SHA ?? "local",
        pages,
        changed: [...changed, ...removed],
    };
    fs.writeFileSync(path.join(outDir, manifestName), JSON.stringify(manifest));
    fs.writeFileSync(path.join(outDir, `${key}.txt`), key);
    console.log(`IndexNow: ${changed.length} changed, ${removed.length} removed`);
}

/**
 * Tells whether the key file is served with the right key.
 * IndexNow reads it for every submission and refuses the addresses while it is not served, which
 * happens for a few minutes after a deployment, when the cache of the host still lacks the file.
 *
 * @returns True when the key file is online
 */
async function keyOnline(): Promise<boolean> {
    try {
        const response = await fetch(`${origin}/${key}.txt?${Date.now()}`, {
            signal: AbortSignal.timeout(15000),
        });
        return response.ok && (await response.text()).trim() === key;
    } catch {
        return false;
    }
}

/**
 * Waits until the manifest of the commit and the key file are online, then sends the addresses
 * of the manifest to IndexNow. The pages have to be live before the search engines come to read
 * them.
 */
async function submit(): Promise<void> {
    let manifest: Manifest | undefined;
    for (let attempt = 0; attempt < 20; attempt++) {
        manifest = await published();
        if (manifest && manifest.commit === (process.env.GITHUB_SHA ?? manifest.commit)) {
            if (manifest.changed.length === 0 || (await keyOnline())) break;
        }
        manifest = undefined;
        await new Promise((resolve) => setTimeout(resolve, 15000));
    }
    if (!manifest) throw new Error("Error: the new version is not online");
    if (manifest.changed.length === 0) {
        console.log("IndexNow: nothing to send");
        return;
    }
    const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
            host,
            key,
            keyLocation: `${origin}/${key}.txt`,
            urlList: manifest.changed,
        }),
    });
    console.log(`IndexNow: sent ${manifest.changed.length} addresses, answer ${response.status}`);
    if (!response.ok && response.status !== 202) {
        throw new Error(`Error: IndexNow refused the addresses: ${await response.text()}`);
    }
}

/**
 * Runs the mode asked on the command line.
 */
async function main(): Promise<void> {
    const mode = process.argv[2];
    if (mode === "plan") await plan();
    else if (mode === "submit") await submit();
    else throw new Error("Usage: indexnow.ts plan|submit [outDir]");
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
