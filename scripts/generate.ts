import * as fs from "fs";
import * as path from "path";

import matter from "gray-matter";
import sharp from "sharp";

import type { ContentImage } from "../src/data/projects";
import { defaultLocale, locales } from "../src/i18n/config";
import { hasPage, type Route, path as routePath } from "../src/i18n/routes";
import { projectOrder } from "../src/lib/order";

import { checkMessages } from "./i18n";
import { buildIco } from "./ico";

interface ProjectMeta {
    id: string;
    name: string;
    description: string;
    longDescription?: string;
    tags: string[];
    github?: string;
    demo?: string;
    article?: string;
    npm?: string;
    launchpad?: string;
    docs?: string;
    image?: string;
    archived?: boolean;
    paused?: boolean;
    work?: boolean;
    lastUpdated?: string;
    version?: string;
}

interface GeneratedProject extends ProjectMeta {
    images?: ContentImage[];
    hasContent: boolean;
}

interface VeilleMeta {
    id: string;
    title: string;
    description: string;
    keywords?: string[];
    url?: string;
    order?: number;
}

interface GeneratedVeille extends VeilleMeta {
    hasContent: boolean;
}

interface DocMeta {
    id: string;
    title: string;
    description: string;
    category: string;
    slug: string;
    order?: number;
}

interface GeneratedDoc extends DocMeta {
    images?: ContentImage[];
    hasContent: boolean;
}

const projectsSource = path.join(process.cwd(), "projects");
const projectsOutput = path.join(process.cwd(), "src", "data", "projects-index.json");
const projectsContentOutput = path.join(process.cwd(), "src", "data", "projects-content.json");
const projectsImagesOutput = path.join(process.cwd(), "src", "data", "projects-images.json");

const veilleSource = path.join(process.cwd(), "veille");
const veilleOutput = path.join(process.cwd(), "src", "data", "veille-index.json");
const veilleContentOutput = path.join(process.cwd(), "src", "data", "veille-content.json");

const docsSource = path.join(process.cwd(), "docs");
const docsOutput = path.join(process.cwd(), "src", "data", "docs-index.json");
const docsContentOutput = path.join(process.cwd(), "src", "data", "docs-content.json");

const publicDir = path.join(process.cwd(), "public");

// Markdown image with a local path, e.g. ![Caption](/images/projects/name/home)
const markdownImage = /!\[([^\]]*)\]\((\/[^)\s]+)\)/g;

// Video path inside a markdown image, played by the page instead of being resolved
const markdownVideo = /\.mp4$/;

/**
 * Resolves one local image: a file under public/, or a base whose `-light` and `-dark` variants
 * both exist as WebP or as SVG; the page then shows the one matching the theme.
 * Exits when the file is missing or the image has no alt.
 *
 * @param owner - Page or entry the image belongs to, used in error messages
 * @param ref - Path of the image, as written in the source
 * @param alt - Alternative text, also shown as the caption
 * @returns The image with its dark variant and pixel size
 */
async function resolveImage(owner: string, ref: string, alt: string): Promise<ContentImage> {
    const exists = (file: string) => fs.existsSync(path.join(publicDir, file));
    const extension = ["webp", "svg"].find(
        (ext) => exists(`${ref}-light.${ext}`) && exists(`${ref}-dark.${ext}`)
    );
    const paired = extension !== undefined;
    const light = `${ref}-light.${extension}`;
    const dark = `${ref}-dark.${extension}`;
    const file = paired ? light : ref;

    if (!alt || !exists(file)) {
        console.error(`Error: image ${ref} of ${owner} is missing in public/ or has no alt`);
        process.exit(1);
    }

    // Width and height let the page reserve the space before the image loads
    const { width = 0, height = 0 } = await sharp(path.join(publicDir, file)).metadata();
    return { ref, src: file, ...(paired && { dark }), alt, width, height };
}

/**
 * Resolves the local images of a markdown page, ignoring code blocks and inline code.
 * A `.mp4` reference is a video: it is checked but not returned.
 *
 * @param pageId - Page ID, used in error messages
 * @param content - Markdown content of the page
 * @returns The images, in reading order and without duplicates
 */
async function resolveImages(pageId: string, content: string): Promise<ContentImage[]> {
    const prose = content.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
    const images: ContentImage[] = [];

    for (const [, alt, ref] of prose.matchAll(markdownImage)) {
        if (images.some((image) => image.ref === ref)) continue;

        // A video is played by the page, so it only has to exist
        if (markdownVideo.test(ref)) {
            if (!alt || !fs.existsSync(path.join(publicDir, ref))) {
                console.error(
                    `Error: video ${ref} of ${pageId} is missing in public/ or has no alt`
                );
                process.exit(1);
            }
            continue;
        }

        images.push(await resolveImage(pageId, ref, alt));
    }

    return images;
}

/**
 * Generates the projects JSON file from markdown sources.
 * Reads all .md files from the projects directory, parses frontmatter and content, resolves
 * the content images, sorts by archived status and order, and outputs to src/data/projects-index.json.
 *
 * @returns Promise that resolves when the file is written
 */
async function generateProjects(): Promise<void> {
    const projects: GeneratedProject[] = [];
    const contents: Record<string, string> = {};
    const projectImages: Record<string, ContentImage[]> = {};

    // Check that the source directory exists
    if (!fs.existsSync(projectsSource)) {
        console.error(`Error: ${projectsSource} does not exist`);
        process.exit(1);
    }

    // Read all project .md files, the ones in work/ carry the work flag
    const projectFiles = [
        { dir: projectsSource, work: false },
        { dir: path.join(projectsSource, "work"), work: true },
    ].flatMap(({ dir, work }) =>
        fs.existsSync(dir)
            ? fs
                  .readdirSync(dir)
                  .filter((file) => file.endsWith(".md"))
                  .map((filename) => ({ filename, dir, work }))
            : []
    );

    for (const { filename, dir, work } of projectFiles) {
        const projectId = filename.replace(".md", "");
        const filePath = path.join(dir, filename);

        if (projects.some((p) => p.id === projectId)) {
            console.error(`Error: project ${projectId} exists in two folders`);
            process.exit(1);
        }

        // Read and parse the file with gray-matter
        const fileContent = fs.readFileSync(filePath, "utf-8");
        let parsed;

        try {
            parsed = matter(fileContent);
        } catch (e) {
            console.error(`Error parsing ${filename}:`, e);
            continue;
        }

        const meta = parsed.data as Omit<ProjectMeta, "id">;
        const content = parsed.content.trim();
        const images = await resolveImages(projectId, content);

        // Detect if content exists (after frontmatter)
        const hasContent = content.length > 0;
        if (hasContent) contents[projectId] = content;
        if (images.length > 0) projectImages[projectId] = images;

        projects.push({
            id: projectId,
            ...meta,
            ...(work && { work }),
            hasContent,
        } as GeneratedProject);
    }

    // Sort: archived last, then by position
    projects.sort((a, b) => {
        if (a.archived && !b.archived) return 1;
        if (!a.archived && b.archived) return -1;
        const ai = projectOrder.indexOf(a.id);
        const bi = projectOrder.indexOf(b.id);
        return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });

    // Write the JSON file
    fs.writeFileSync(projectsOutput, JSON.stringify(projects, null, 4), "utf-8");
    fs.writeFileSync(projectsContentOutput, JSON.stringify(contents), "utf-8");
    fs.writeFileSync(projectsImagesOutput, JSON.stringify(projectImages), "utf-8");

    console.log(`Generated ${projects.length} projects to ${projectsOutput}`);
    console.log(`  - ${projects.filter((p) => p.hasContent).length} with content`);
    console.log(`  - ${projects.filter((p) => p.archived).length} archived`);
}

/**
 * Generates the veille (tech watch) JSON file from markdown sources.
 * Reads all .md files from the veille directory, parses frontmatter and content,
 * sorts by order, and outputs to src/data/veille-index.json.
 *
 * @returns void
 */
function generateVeilles(): void {
    const veilles: GeneratedVeille[] = [];
    const contents: Record<string, string> = {};

    // Check that the source directory exists
    if (!fs.existsSync(veilleSource)) {
        console.error(`Error: ${veilleSource} does not exist`);
        process.exit(1);
    }

    // Read all veille .md files
    const veilleFiles = fs.readdirSync(veilleSource).filter((file) => file.endsWith(".md"));

    for (const filename of veilleFiles) {
        const veilleId = filename.replace(".md", "");
        const filePath = path.join(veilleSource, filename);

        // Read and parse the file with gray-matter
        const fileContent = fs.readFileSync(filePath, "utf-8");
        let parsed;

        try {
            parsed = matter(fileContent);
        } catch (e) {
            console.error(`Error parsing ${filename}:`, e);
            continue;
        }

        const meta = parsed.data as Omit<VeilleMeta, "id">;
        const content = parsed.content.trim();

        // Detect if content exists (after frontmatter)
        const hasContent = content.length > 0;
        if (hasContent) contents[veilleId] = content;

        veilles.push({
            id: veilleId,
            ...meta,
            hasContent,
        } as GeneratedVeille);
    }

    // Sort by order
    veilles.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

    // Write the JSON file
    fs.writeFileSync(veilleOutput, JSON.stringify(veilles, null, 4), "utf-8");
    fs.writeFileSync(veilleContentOutput, JSON.stringify(contents), "utf-8");

    console.log(`Generated ${veilles.length} veille entries to ${veilleOutput}`);
    console.log(`  - ${veilles.filter((v) => v.hasContent).length} with content`);
}

/**
 * Recursively finds all .md files in a directory and its subdirectories.
 *
 * @param dir - The directory to search
 * @param fileList - Accumulator for found files
 * @returns Array of file paths
 */
function findMarkdownFiles(dir: string, fileList: string[] = []): string[] {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            findMarkdownFiles(filePath, fileList);
        } else if (file.endsWith(".md")) {
            fileList.push(filePath);
        }
    }

    return fileList;
}

/**
 * Generates the documentation JSON file from markdown sources.
 * Reads all .md files from the docs directory recursively, parses frontmatter and content,
 * automatically detects category from folder structure, resolves the images placed in the
 * content, sorts by category and order, and outputs to src/data/docs-index.json.
 *
 * Structure expected: docs/<category>/<slug>.md
 *
 * @returns Promise that resolves when the file is written
 */
async function generateDocs(): Promise<void> {
    const docs: GeneratedDoc[] = [];
    const contents: Record<string, string> = {};

    // Check that the source directory exists
    if (!fs.existsSync(docsSource)) {
        console.error(`Error: ${docsSource} does not exist`);
        process.exit(1);
    }

    // Recursively read all documentation .md files
    const docFiles = findMarkdownFiles(docsSource);

    for (const filePath of docFiles) {
        // Extract category and slug from the file path
        const relativePath = path.relative(docsSource, filePath);
        const parts = relativePath.split(path.sep);

        // If the file is in a subdirectory, use the folder name as category
        const category = parts.length > 1 ? parts[0] : "general";
        const filename = parts[parts.length - 1];
        const slug = filename.replace(".md", "");

        // Generate a unique ID: category-slug
        const docId = `${category}-${slug}`;

        // Read and parse the file with gray-matter
        const fileContent = fs.readFileSync(filePath, "utf-8");
        let parsed;

        try {
            parsed = matter(fileContent);
        } catch (e) {
            console.error(`Error parsing ${relativePath}:`, e);
            continue;
        }

        const meta = parsed.data as Partial<Omit<DocMeta, "id">>;
        const content = parsed.content.trim();
        const images = await resolveImages(docId, content);

        // Detect if content exists (after frontmatter)
        const hasContent = content.length > 0;
        if (hasContent) contents[docId] = content;

        // Frontmatter metadata takes priority over inferred values
        docs.push({
            id: docId,
            category: meta.category ?? category,
            slug: meta.slug ?? slug,
            title: meta.title ?? slug,
            description: meta.description ?? "",
            order: meta.order,
            ...(images.length > 0 && { images }),
            hasContent,
        });
    }

    // Sort by category then by order
    docs.sort((a, b) => {
        if (a.category !== b.category) {
            return a.category.localeCompare(b.category);
        }
        return (a.order ?? 999) - (b.order ?? 999);
    });

    // Write the JSON file
    fs.writeFileSync(docsOutput, JSON.stringify(docs, null, 4), "utf-8");
    fs.writeFileSync(docsContentOutput, JSON.stringify(contents), "utf-8");

    console.log(`Generated ${docs.length} docs to ${docsOutput}`);
    console.log(`  - ${docs.filter((d) => d.hasContent).length} with content`);

    // Display found categories
    const categories = [...new Set(docs.map((d) => d.category))];
    console.log(`  - Categories: ${categories.join(", ")}`);
}

const sitemapOutput = path.join(process.cwd(), "public", "sitemap.xml");

/**
 * Builds a single XML <url> entry for the sitemap.
 *
 * @param loc - Full URL
 * @param lastmod - ISO date string
 * @param priority - Priority value (0.0 to 1.0)
 * @param changefreq - Change frequency
 * @param alternates - Address of the same page in each language, when it has a twin
 * @returns XML string for the URL entry
 */
function buildUrlEntry(
    loc: string,
    lastmod: string,
    priority: string,
    changefreq: string,
    alternates: Record<string, string> = {}
): string {
    const links = Object.entries(alternates).map(
        ([lang, href]) =>
            `\n        <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`
    );

    return `    <url>
        <loc>${loc}</loc>${links.join("")}
        <lastmod>${lastmod}</lastmod>
        <changefreq>${changefreq}</changefreq>
        <priority>${priority}</priority>
    </url>`;
}

/**
 * Generates the sitemap.xml file from static pages and generated data.
 * Reads the previously generated JSON files and builds a complete sitemap.
 *
 * @returns void
 */
function generateSitemap(): void {
    const baseUrl = "https://sylvain.sh";
    const now = new Date().toISOString();

    const staticPages = [
        { path: "/articles/", priority: "0.6", changefreq: "monthly" },
        { path: "/help/", priority: "0.7", changefreq: "weekly" },
        { path: "/tech/", priority: "0.6", changefreq: "monthly" },
        { path: "/veille/", priority: "0.6", changefreq: "monthly" },
        { path: "/badges/", priority: "0.5", changefreq: "monthly" },
        { path: "/certifications/", priority: "0.5", changefreq: "monthly" },
        { path: "/labs/", priority: "0.4", changefreq: "monthly" },
        { path: "/mentions/", priority: "0.3", changefreq: "yearly" },
        { path: "/confidentialite/", priority: "0.3", changefreq: "yearly" },
    ];

    const twinned: { route: Route; priority: string; changefreq: string }[] = [
        { route: "home", priority: "1.0", changefreq: "weekly" },
        { route: "projects", priority: "0.8", changefreq: "monthly" },
        { route: "contact", priority: "0.7", changefreq: "monthly" },
        { route: "career", priority: "0.7", changefreq: "monthly" },
    ];

    const projects: GeneratedProject[] = JSON.parse(fs.readFileSync(projectsOutput, "utf-8"));
    const veilles: GeneratedVeille[] = JSON.parse(fs.readFileSync(veilleOutput, "utf-8"));
    const docs: GeneratedDoc[] = JSON.parse(fs.readFileSync(docsOutput, "utf-8"));

    const urls: string[] = [];

    for (const { route, priority, changefreq } of twinned) {
        const alternates: Record<string, string> = {};
        for (const locale of locales) {
            if (hasPage(route, locale)) alternates[locale] = baseUrl + routePath(route, locale);
        }
        alternates["x-default"] = baseUrl + routePath(route, defaultLocale);

        for (const href of Object.values(alternates).filter((v, i, all) => all.indexOf(v) === i)) {
            urls.push(buildUrlEntry(href, now, priority, changefreq, alternates));
        }
    }

    for (const page of staticPages) {
        urls.push(buildUrlEntry(baseUrl + page.path, now, page.priority, page.changefreq));
    }

    for (const project of projects.filter((p) => p.hasContent)) {
        const lastmod = project.lastUpdated ? new Date(project.lastUpdated).toISOString() : now;
        urls.push(buildUrlEntry(`${baseUrl}/projet/${project.id}/`, lastmod, "0.7", "monthly"));
    }

    for (const veille of veilles.filter((v) => v.hasContent)) {
        urls.push(buildUrlEntry(`${baseUrl}/veille/${veille.id}/`, now, "0.6", "monthly"));
    }

    const categories = [...new Set(docs.map((d) => d.category))];
    for (const category of categories) {
        urls.push(buildUrlEntry(`${baseUrl}/help/${category}/`, now, "0.5", "weekly"));
    }

    for (const doc of docs.filter((d) => d.hasContent)) {
        urls.push(
            buildUrlEntry(`${baseUrl}/help/${doc.category}/${doc.slug}/`, now, "0.5", "monthly")
        );
    }

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>`;

    fs.writeFileSync(sitemapOutput, sitemap, "utf-8");

    console.log(`Generated sitemap with ${urls.length} URLs to ${sitemapOutput}`);
}

const faviconSource = path.join(process.cwd(), "public", "images", "logo.png");

/**
 * Generates favicon variants from the source logo image.
 * Creates properly sized PNG favicons, apple touch icon, android chrome icons and the
 * WebP avatars of the home page from the high-resolution source logo.
 *
 * @returns Promise that resolves when all favicons are generated
 */
async function generateFavicons(): Promise<void> {
    if (!fs.existsSync(faviconSource)) {
        console.error(`Error: ${faviconSource} does not exist`);
        process.exit(1);
    }

    const variants = [
        { name: "favicon-16x16.png", size: 16 },
        { name: "favicon-32x32.png", size: 32 },
        { name: "apple-touch-icon.png", size: 180 },
        { name: "android-chrome-192x192.png", size: 192 },
        { name: "android-chrome-512x512.png", size: 512 },
    ];

    for (const variant of variants) {
        await sharp(faviconSource)
            .resize(variant.size, variant.size)
            .png()
            .toFile(path.join(publicDir, variant.name));
    }

    // Avatar of the home page, at the size it is shown at and at twice that size, as light WebPs
    for (const [name, size] of [
        ["avatar-120.webp", 120],
        ["avatar.webp", 240],
    ] as const) {
        await sharp(faviconSource)
            .resize(size, size)
            .webp({ quality: 85 })
            .toFile(path.join(publicDir, name));
    }

    // Generate a true multi-resolution favicon.ico
    fs.writeFileSync(
        path.join(publicDir, "favicon.ico"),
        buildIco(
            await Promise.all(
                [16, 32, 48, 256].map(async (size) => ({
                    size,
                    buffer: await sharp(faviconSource).resize(size, size).png().toBuffer(),
                }))
            )
        )
    );

    console.log(
        `Generated ${variants.length} favicon variants + favicon.ico + 2 avatars to ${publicDir}`
    );
}

/**
 * Runs every generator in order, after the messages check. The sitemap reads the JSON files
 * written before it.
 *
 * @returns Promise that resolves when every file is generated
 */
async function main(): Promise<void> {
    checkMessages();
    await generateProjects();
    generateVeilles();
    await generateDocs();
    generateSitemap();
    await generateFavicons();
}

main();
