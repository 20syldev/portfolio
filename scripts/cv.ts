import { spawn } from "child_process";
import * as fs from "fs";
import * as http from "http";
import type { AddressInfo } from "net";
import * as os from "os";
import * as path from "path";

const outDir = path.join(process.cwd(), "out");
const target = path.resolve(process.argv[2] ?? path.join(outDir, "CV.pdf"));
const browser = process.env.BROWSER_BIN ?? "google-chrome";

// Fixed path, so the browser reuses its profile between runs
const profileDir = path.join(os.tmpdir(), "portfolio-cv-browser");

// Postal address printed on the PDF only: the published page leaves it out
const city = "78550 Houdan";

interface CvPage {
    language: string;
    route: string;
    file: string;
}

// One PDF per language: the French one is the target, the English one is written next to it
const cvPages: CvPage[] = [
    { language: "fr", route: "/cv/", file: target },
    { language: "en", route: "/en/cv/", file: path.join(path.dirname(target), "CV-en.pdf") },
];

const types: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript",
    ".css": "text/css",
    ".woff2": "font/woff2",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".json": "application/json",
    ".txt": "text/plain; charset=utf-8",
};

/**
 * Fills the element marked data-pdf="city" with the postal address and strips the scripts.
 * Without scripts React never hydrates the page back to the published HTML, so the print
 * stylesheet alone lays out the sheet.
 *
 * @param html - Exported HTML of the CV page
 * @param route - Address of the CV page, for the error message
 * @returns The HTML with the city filled in and the scripts removed
 */
function personalise(html: string, route: string): string {
    const located = html.replace(
        /<span data-pdf="city" hidden="">\s*<\/span>/,
        `<span data-pdf="city">${city}</span>`
    );

    if (located === html) {
        throw new Error(`Error: the data-pdf="city" marker of out${route}index.html was not found`);
    }
    return located.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
}

/**
 * Serves the static export on a free local port, with the personalised CV pages.
 *
 * @returns The listening server
 */
function serve(): Promise<http.Server> {
    const server = http.createServer((req, res) => {
        const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
        const file = path.join(outDir, pathname, pathname.endsWith("/") ? "index.html" : "");

        if (!file.startsWith(outDir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
            res.writeHead(404).end();
            return;
        }

        const body = fs.readFileSync(file);
        res.writeHead(200, {
            "Content-Type": types[path.extname(file)] ?? "application/octet-stream",
        });
        res.end(
            cvPages.some((page) => page.route === pathname)
                ? personalise(body.toString("utf-8"), pathname)
                : body
        );
    });

    return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

/**
 * Prints a page to a PDF file with a headless browser.
 *
 * @param url - Address of the page served locally by serve()
 * @param file - Path the browser writes the PDF to
 * @returns Promise that resolves when the browser exits with 0, whether or not it wrote the file
 */
function print(url: string, file: string): Promise<void> {
    const args = [
        "--headless",
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        "--no-pdf-header-footer",
        "--virtual-time-budget=5000",
        `--user-data-dir=${profileDir}`,
        `--print-to-pdf=${file}`,
        ...(process.env.CI ? ["--no-sandbox"] : []),
        url,
    ];

    return new Promise((resolve, reject) => {
        const child = spawn(browser, args, { stdio: ["ignore", "ignore", "pipe"] });
        let stderr = "";
        child.stderr.on("data", (chunk) => (stderr += chunk));
        child.on("error", (error) =>
            reject(new Error(`Error: cannot start ${browser}: ${error.message}`))
        );
        child.on("exit", (code) =>
            code === 0
                ? resolve()
                : reject(new Error(`Error: ${browser} exited with ${code}\n${stderr}`))
        );
    });
}

/**
 * Prints one CV page to a draft PDF and checks it.
 *
 * @param page - CV page to print
 * @param port - Port of the local server that serves the static export
 * @returns Path of the draft PDF, which holds exactly one page
 */
async function render(page: CvPage, port: number): Promise<string> {
    const draft = path.join(os.tmpdir(), `portfolio-cv-${process.pid}-${page.language}.pdf`);
    await print(`http://127.0.0.1:${port}${page.route}`, draft);

    // On some flags the browser exits with 0 without writing anything, so the file is checked
    if (!fs.existsSync(draft)) {
        throw new Error(`Error: ${browser} exited without writing the PDF of ${page.route}`);
    }

    const pdf = fs.readFileSync(draft).toString("latin1");
    const pages = pdf.match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
    if (pages !== 1) {
        fs.rmSync(draft);
        throw new Error(`Error: the CV at ${page.route} has ${pages} pages instead of 1`);
    }
    return draft;
}

/**
 * Prints the CV pages of the static export (/cv/ and /en/cv/) to one-page A4 PDFs with a
 * headless browser.
 * Usage: npm run cv [-- <out.pdf>] after npm run build. The French CV is written to out/CV.pdf by
 * default, or to the given path, and the English one next to it as CV-en.pdf.
 *
 * @returns Promise that resolves when the PDFs are written
 */
async function main(): Promise<void> {
    for (const page of cvPages) {
        if (!fs.existsSync(path.join(outDir, page.route, "index.html"))) {
            throw new Error(
                `Error: out${page.route}index.html is missing, run npm run build first`
            );
        }
    }

    // Printed aside first, so a target is only replaced when every PDF is checked
    const drafts: string[] = [];
    const server = await serve();
    const { port } = server.address() as AddressInfo;

    try {
        for (const page of cvPages) drafts.push(await render(page, port));

        cvPages.forEach((page, index) => {
            fs.mkdirSync(path.dirname(page.file), { recursive: true });
            fs.copyFileSync(drafts[index], page.file);
            console.log(
                `Generated ${page.file} (${Math.round(fs.statSync(page.file).size / 1024)} KB)`
            );
        });
    } finally {
        server.close();
        for (const draft of drafts) fs.rmSync(draft, { force: true });
    }
}

main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
});
