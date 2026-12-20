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
    crates?: string;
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

// What an English page changes in a project, the other fields do not depend on the language
interface ProjectText {
    name?: string;
    description?: string;
    longDescription?: string;
    tags?: string[];
    article?: string;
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

// What an English entry changes in a veille, the other fields do not depend on the language
interface VeilleText {
    description?: string;
    keywords?: string[];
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

// What an English guide changes in a doc, the other fields do not depend on the language
interface DocText {
    title?: string;
    description?: string;
}

const projectsSource = path.join(process.cwd(), "projects");
const projectsOutput = path.join(process.cwd(), "src", "data", "projects-index.json");
const projectsContentOutput = path.join(process.cwd(), "src", "data", "projects-content.json");
const projectsImagesOutput = path.join(process.cwd(), "src", "data", "projects-images.json");

// English pages mirror the folder of the French ones: projects/en/<id>.md and projects/en/work/<id>.md
const translationsSource = path.join(projectsSource, "en");
const translationsOutput = path.join(process.cwd(), "src", "data", "projects-en.json");
const translationsContentOutput = path.join(
    process.cwd(),
    "src",
    "data",
    "projects-content-en.json"
);
const translationsImagesOutput = path.join(process.cwd(), "src", "data", "projects-images-en.json");

// Fields an English page may set, matched against the French page of the same project
const translatedFields = ["name", "description", "longDescription", "tags", "article"] as const;

const veilleSource = path.join(process.cwd(), "veille");
const veilleOutput = path.join(process.cwd(), "src", "data", "veille-index.json");
const veilleContentOutput = path.join(process.cwd(), "src", "data", "veille-content.json");

// English entries mirror the French ones: veille/en/<id>.md, with a front matter and a body
const veilleTranslationsSource = path.join(veilleSource, "en");
const veilleTranslationsOutput = path.join(process.cwd(), "src", "data", "veille-en.json");
const veilleTranslationsContentOutput = path.join(
    process.cwd(),
    "src",
    "data",
    "veille-content-en.json"
);

// Fields an English entry may set, matched against the French entry of the same veille
const translatedVeilleFields = ["description", "keywords"] as const;

const docsSource = path.join(process.cwd(), "docs");
const docsOutput = path.join(process.cwd(), "src", "data", "docs-index.json");
const docsContentOutput = path.join(process.cwd(), "src", "data", "docs-content.json");

// English guides mirror the folders of the French ones: docs/en/<category>/<slug>.md
const docsTranslationsSource = path.join(docsSource, "en");
const docsTranslationsOutput = path.join(process.cwd(), "src", "data", "docs-en.json");
const docsTranslationsContentOutput = path.join(
    process.cwd(),
    "src",
    "data",
    "docs-content-en.json"
);
const docsTranslationsImagesOutput = path.join(process.cwd(), "src", "data", "docs-images-en.json");

// Fields an English guide may set, the category, the slug and the order come from the French one
const translatedDocFields = ["title", "description"] as const;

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
 * Lists the markdown pages of a projects folder, the ones in work/ carry the work flag.
 *
 * @param root - Folder that holds the pages and its work/ subfolder
 * @returns The files with the folder they are in
 */
function listProjectFiles(root: string): { filename: string; dir: string; work: boolean }[] {
    return [
        { dir: root, work: false },
        { dir: path.join(root, "work"), work: true },
    ].flatMap(({ dir, work }) =>
        fs.existsSync(dir)
            ? fs
                  .readdirSync(dir)
                  .filter((file) => file.endsWith(".md"))
                  .map((filename) => ({ filename, dir, work }))
            : []
    );
}

/**
 * Lists the heading anchors of a markdown page, ignoring code blocks.
 *
 * @param content - Markdown content of the page
 * @returns The anchors written as {#id}, in reading order
 */
function headingAnchors(content: string): string[] {
    const prose = content.replace(/```[\s\S]*?```/g, "");
    return [...prose.matchAll(/\{#([a-z0-9-]+)\}\s*$/gim)].map((match) => match[1]);
}

/**
 * Lists the local images and videos of a markdown page, ignoring code blocks and inline code.
 *
 * @param content - Markdown content of the page
 * @returns The paths, in reading order
 */
function mediaRefs(content: string): string[] {
    const prose = content.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
    return [...prose.matchAll(markdownImage)].map((match) => match[2]);
}

/**
 * Lists the links of a markdown page that lead to the page of another project, with their anchor.
 *
 * @param content - Markdown content of the page
 * @param prefix - Address the project pages of the language live under
 * @returns The identifier of each project linked to, followed by its anchor, in reading order
 */
function projectLinks(content: string, prefix: string): string[] {
    const prose = content.replace(/```[\s\S]*?```/g, "");
    const links = new RegExp(`\\]\\(${prefix}([a-z0-9-]+)/?(#[^)\\s]*)?\\)`, "g");
    return [...prose.matchAll(links)].map((match) => `${match[1]}${match[2] ?? ""}`);
}

/**
 * Lists the links of a markdown page that lead to a guide of the documentation, with their anchor.
 *
 * @param content - Markdown content of the page
 * @param prefix - Address the guides of the language live under
 * @returns The category and slug of each guide linked to, followed by its anchor, in reading order
 */
function docLinks(content: string, prefix: string): string[] {
    const prose = content.replace(/```[\s\S]*?```/g, "");
    const links = new RegExp(`\\]\\(${prefix}([a-z0-9/-]+?)/?(#[^)\\s]*)?\\)`, "g");
    return [...prose.matchAll(links)].map((match) => `${match[1]}${match[2] ?? ""}`);
}

/**
 * Reads the English page of a project and checks it against the French one: same folder, same
 * fields, same anchors and images, and links to the English pages of the other projects.
 * The English page is kept apart from the French project, which stays the source of everything
 * that does not depend on the language.
 *
 * @param french - The French project
 * @param content - Markdown content of the French page
 * @param file - The English page, when it exists
 * @returns The English text, content and images of the project, with the problems found
 */
async function readTranslation(
    french: GeneratedProject,
    content: string,
    file: { filename: string; dir: string; work: boolean } | undefined
) {
    const id = french.id;
    const problems: string[] = [];
    const empty = { problems, text: { hasContent: false } as ProjectText, content: "", images: [] };

    if (!file) {
        problems.push(
            `${id}: no English page, expected projects/en/${french.work ? "work/" : ""}${id}.md`
        );
        return empty;
    }

    let parsed;

    try {
        parsed = matter(fs.readFileSync(path.join(file.dir, file.filename), "utf-8"));
    } catch (e) {
        problems.push(`${id}: cannot parse projects/en/${file.work ? "work/" : ""}${id}.md: ${e}`);
        return empty;
    }

    const meta = parsed.data as Record<string, unknown>;
    const body = parsed.content.trim();
    const englishImages = await resolveImages(`${id} (en)`, body);

    const extra = Object.keys(meta).filter(
        (key) => !(translatedFields as readonly string[]).includes(key)
    );
    if (extra.length) problems.push(`${id}: fields that do not depend on the language: ${extra}`);
    if (!meta.description) problems.push(`${id}: no description`);
    if (meta.description === french.description) {
        problems.push(`${id}: the description is the French one`);
    }
    if (french.longDescription && !meta.longDescription) problems.push(`${id}: no longDescription`);
    if (!french.longDescription && meta.longDescription) {
        problems.push(`${id}: longDescription, which the French page does not have`);
    }
    if (Array.isArray(meta.tags) && meta.tags.length !== french.tags.length) {
        problems.push(`${id}: ${meta.tags.length} tags, the French page has ${french.tags.length}`);
    }

    if (body.length > 0 !== content.length > 0) {
        problems.push(`${id}: the content exists in one language only`);
    }
    if (body.length > 0 && body === content) problems.push(`${id}: the content is the French one`);
    if (headingAnchors(body).join() !== headingAnchors(content).join()) {
        problems.push(`${id}: the heading anchors differ from the French page`);
    }
    if (mediaRefs(body).join() !== mediaRefs(content).join()) {
        problems.push(`${id}: the images or videos differ from the French page`);
    }
    if (/\]\(\/projet\b|sylvain\.sh\/projet\b/.test(body)) {
        problems.push(`${id}: a link to /projet, the English pages live under /en/project/`);
    }
    if (projectLinks(body, "/en/project/").join() !== projectLinks(content, "/projet/").join()) {
        problems.push(`${id}: the links to other projects differ from the French page`);
    }
    if (/\]\(\/help\b|sylvain\.sh\/help\b/.test(body)) {
        problems.push(`${id}: a link to /help, the English guides live under /en/help/`);
    }
    if (docLinks(body, "/en/help/").join() !== docLinks(content, "/help/").join()) {
        problems.push(`${id}: the links to the guides differ from the French page`);
    }

    const text: ProjectText = { hasContent: body.length > 0 };
    for (const field of translatedFields) {
        const value = meta[field] as never;
        if (value !== undefined && JSON.stringify(value) !== JSON.stringify(french[field])) {
            Object.assign(text, { [field]: value });
        }
    }

    return { problems, text, content: body, images: englishImages };
}

/**
 * Generates the projects JSON files from markdown sources.
 * Reads all .md files from the projects directory, parses frontmatter and content, resolves
 * the content images, sorts by archived status and order, and outputs to src/data/projects-index.json.
 * The English pages under projects/en/ give a second set of files that only holds what differs:
 * the text of the projects, their content and their images.
 *
 * @returns Promise that resolves when the files are written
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

    for (const { filename, dir, work } of listProjectFiles(projectsSource)) {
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

    // Read the English page of every project, and the ones that have no French page
    const translations = listProjectFiles(translationsSource);
    const texts: Record<string, ProjectText> = {};
    const translatedContents: Record<string, string> = {};
    const translatedImages: Record<string, ContentImage[]> = {};
    const key = (id: string, work: boolean) => `${work ? "work/" : ""}${id}`;
    const wanted = new Set(projects.map((p) => key(p.id, !!p.work)));
    const problems = translations
        .map(({ filename, work }) => key(filename.replace(".md", ""), work))
        .filter((found) => !wanted.has(found))
        .map((found) => `projects/en/${found}.md: no French page at projects/${found}.md`);

    for (const project of projects) {
        const file = translations.find(
            ({ filename, work }) =>
                key(filename.replace(".md", ""), work) === key(project.id, !!project.work)
        );
        const found = await readTranslation(project, contents[project.id] ?? "", file);

        problems.push(...found.problems);
        texts[project.id] = found.text;
        if (found.content) translatedContents[project.id] = found.content;
        if (found.images.length > 0) translatedImages[project.id] = found.images;
    }

    if (problems.length > 0) {
        console.error(`Error: the English project pages do not match the French ones:`);
        for (const problem of problems) console.error(`  - ${problem}`);
        process.exit(1);
    }

    // Sort: archived last, then by position
    const position = (project: GeneratedProject) => {
        const index = projectOrder.indexOf(project.id);
        return index === -1 ? 999 : index;
    };
    projects.sort((a, b) => {
        if (a.archived && !b.archived) return 1;
        if (!a.archived && b.archived) return -1;
        return position(a) - position(b);
    });

    // Write the JSON files
    fs.writeFileSync(projectsOutput, JSON.stringify(projects, null, 4), "utf-8");
    fs.writeFileSync(projectsContentOutput, JSON.stringify(contents), "utf-8");
    fs.writeFileSync(projectsImagesOutput, JSON.stringify(projectImages), "utf-8");
    fs.writeFileSync(translationsOutput, JSON.stringify(texts), "utf-8");
    fs.writeFileSync(translationsContentOutput, JSON.stringify(translatedContents), "utf-8");
    fs.writeFileSync(translationsImagesOutput, JSON.stringify(translatedImages), "utf-8");

    console.log(`Generated ${projects.length} projects to ${projectsOutput}`);
    console.log(`  - ${projects.filter((p) => p.hasContent).length} with content`);
    console.log(`  - ${projects.filter((p) => p.archived).length} archived`);
    console.log(
        `  - ${Object.values(texts).filter((t) => t.hasContent).length} with English content`
    );
}

/**
 * Lists the headings of a markdown page by level, ignoring code blocks.
 *
 * @param content - Markdown content of the page
 * @returns The level of each heading, in reading order
 */
function headingLevels(content: string): number[] {
    const prose = content.replace(/```[\s\S]*?```/g, "");
    return [...prose.matchAll(/^(#{1,6}) /gm)].map((match) => match[1].length);
}

/**
 * Counts what the sources section of a veille article is made of: the categories (#### titles)
 * and the links they list. The page turns that section into a grid, so a layout that differs from
 * the French one would break it.
 *
 * @param content - Markdown content of the article
 * @returns The number of categories and of links, or null when there is no sources section
 */
function sourcesShape(content: string): string | null {
    const section = content.match(/^## Sources.*\n([\s\S]*)$/m);
    if (!section) return null;

    const categories = section[1].match(/^#### /gm)?.length ?? 0;
    const links = section[1].match(/^- \[.*?\]\(.*?\)/gm)?.length ?? 0;
    return `${categories}:${links}`;
}

/**
 * Reads the English entry of a veille and checks it against the French one: same fields, same
 * number of keywords, and a body that has the same structure as the French article (anchors,
 * headings, code blocks, sources, images, videos and links to other pages of the site).
 *
 * @param french - The French veille
 * @param content - Markdown content of the French article
 * @returns The English text and content of the veille, with the problems found
 */
function readVeilleTranslation(french: GeneratedVeille, content: string) {
    const id = french.id;
    const problems: string[] = [];
    const text: VeilleText = {};
    const file = path.join(veilleTranslationsSource, `${id}.md`);
    const empty = { problems, text, content: "" };

    if (!fs.existsSync(file)) {
        problems.push(`${id}: no English entry, expected veille/en/${id}.md`);
        return empty;
    }

    let parsed;

    try {
        parsed = matter(fs.readFileSync(file, "utf-8"));
    } catch (e) {
        problems.push(`${id}: cannot parse veille/en/${id}.md: ${e}`);
        return empty;
    }

    const meta = parsed.data as Record<string, unknown>;
    const body = parsed.content.trim();
    const count = (value: unknown) => (Array.isArray(value) ? value.length : 0);

    const extra = Object.keys(meta).filter(
        (key) => !(translatedVeilleFields as readonly string[]).includes(key)
    );
    if (extra.length) problems.push(`${id}: fields that do not depend on the language: ${extra}`);
    if (!meta.description) problems.push(`${id}: no description`);
    if (meta.description === french.description) {
        problems.push(`${id}: the description is the French one`);
    }
    if (count(meta.keywords) !== count(french.keywords)) {
        problems.push(
            `${id}: ${count(meta.keywords)} keywords, the French entry has ${count(french.keywords)}`
        );
    }

    if (body.length > 0 !== content.length > 0) {
        problems.push(`${id}: the content exists in one language only`);
    }
    if (body.length > 0 && body === content) problems.push(`${id}: the content is the French one`);
    if (headingAnchors(body).join() !== headingAnchors(content).join()) {
        problems.push(`${id}: the heading anchors differ from the French article`);
    }
    if (headingLevels(body).join() !== headingLevels(content).join()) {
        problems.push(`${id}: the headings differ from the French article`);
    }
    if ((body.match(/```/g)?.length ?? 0) !== (content.match(/```/g)?.length ?? 0)) {
        problems.push(`${id}: the code blocks differ from the French article`);
    }
    if (sourcesShape(body) !== sourcesShape(content)) {
        problems.push(`${id}: the sources differ from the French article`);
    }
    if (mediaRefs(body).join() !== mediaRefs(content).join()) {
        problems.push(`${id}: the images or videos differ from the French article`);
    }
    if (/\]\(\/(projet|veille)\b|sylvain\.sh\/(projet|veille)\b/.test(body)) {
        problems.push(
            `${id}: a link to /projet or /veille, the English pages live under /en/project/ and /en/watch/`
        );
    }
    if (projectLinks(body, "/en/project/").join() !== projectLinks(content, "/projet/").join()) {
        problems.push(`${id}: the links to projects differ from the French article`);
    }
    if (projectLinks(body, "/en/watch/").join() !== projectLinks(content, "/veille/").join()) {
        problems.push(`${id}: the links to other veilles differ from the French article`);
    }
    if (/\]\(\/help\b|sylvain\.sh\/help\b/.test(body)) {
        problems.push(`${id}: a link to /help, the English guides live under /en/help/`);
    }
    if (docLinks(body, "/en/help/").join() !== docLinks(content, "/help/").join()) {
        problems.push(`${id}: the links to the guides differ from the French article`);
    }

    for (const field of translatedVeilleFields) {
        const value = meta[field] as never;
        if (value !== undefined && JSON.stringify(value) !== JSON.stringify(french[field])) {
            Object.assign(text, { [field]: value });
        }
    }

    return { problems, text, content: body };
}

/**
 * Generates the veille (tech watch) JSON file from markdown sources.
 * Reads all .md files from the veille directory, parses frontmatter and content,
 * sorts by order, and outputs to src/data/veille-index.json.
 * The English entries under veille/en/ give a second set of files that only holds what differs:
 * the text of the veilles and their content.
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

    // Read the English entry of every veille, and the ones that have no French article
    const texts: Record<string, VeilleText> = {};
    const translatedContents: Record<string, string> = {};
    const translated = fs.existsSync(veilleTranslationsSource)
        ? fs.readdirSync(veilleTranslationsSource).filter((file) => file.endsWith(".md"))
        : [];
    const problems = translated
        .map((file) => file.replace(".md", ""))
        .filter((id) => !veilles.some((veille) => veille.id === id))
        .map((id) => `veille/en/${id}.md: no French article at veille/${id}.md`);

    for (const veille of veilles) {
        const found = readVeilleTranslation(veille, contents[veille.id] ?? "");

        problems.push(...found.problems);
        texts[veille.id] = found.text;
        if (found.content) translatedContents[veille.id] = found.content;
    }

    if (problems.length > 0) {
        console.error(`Error: the English veille entries do not match the French ones:`);
        for (const problem of problems) console.error(`  - ${problem}`);
        process.exit(1);
    }

    // Sort by order
    veilles.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

    // Write the JSON files
    fs.writeFileSync(veilleOutput, JSON.stringify(veilles, null, 4), "utf-8");
    fs.writeFileSync(veilleContentOutput, JSON.stringify(contents), "utf-8");
    fs.writeFileSync(veilleTranslationsOutput, JSON.stringify(texts), "utf-8");
    fs.writeFileSync(veilleTranslationsContentOutput, JSON.stringify(translatedContents), "utf-8");

    console.log(`Generated ${veilles.length} veille entries to ${veilleOutput}`);
    console.log(`  - ${veilles.filter((v) => v.hasContent).length} with content`);
    console.log(`  - ${Object.keys(translatedContents).length} with English content`);
}

/**
 * Recursively finds all .md files in a directory and its subdirectories.
 *
 * @param dir - The directory to search
 * @param fileList - Accumulator for found files
 * @param skip - A folder to leave out, with everything below it
 * @returns Array of file paths
 */
function findMarkdownFiles(dir: string, fileList: string[] = [], skip?: string): string[] {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            if (filePath !== skip) findMarkdownFiles(filePath, fileList, skip);
        } else if (file.endsWith(".md")) {
            fileList.push(filePath);
        }
    }

    return fileList;
}

/**
 * Gives the English address of a link to another page of the site, the way the English guides
 * write it: the documentation, the projects and the tech watch have English pages of their own.
 * Every other link is returned as it is.
 *
 * @param url - Target of a link, as written in the French guide
 * @returns The target the English guide has to use
 */
function englishLink(url: string): string {
    const address = url.replace(/^https:\/\/sylvain\.sh(?=\/)/, "");
    const origin = url.slice(0, url.length - address.length);

    if (address.startsWith("/help")) return `${origin}/en${address}`;
    if (address.startsWith("/projet"))
        return `${origin}/en/project${address.slice("/projet".length)}`;
    if (address.startsWith("/veille"))
        return `${origin}/en/watch${address.slice("/veille".length)}`;
    return url;
}

/**
 * Lists the lines of a markdown page that are not in a code block, a fence line standing for the
 * whole block so that its position is kept.
 *
 * @param content - Markdown content of the page
 * @returns The lines outside the code blocks
 */
function proseLines(content: string): string[] {
    const lines: string[] = [];
    let inside = false;

    for (const line of content.split("\n")) {
        if (line.trimStart().startsWith("```")) {
            inside = !inside;
            lines.push("```");
        } else if (!inside) {
            lines.push(line);
        }
    }

    return lines;
}

/**
 * Measures what the structure of a guide is made of, so that a translation can be checked
 * against the French guide: the anchors, the levels of the headings, the code blocks with their
 * language, the links, the images, the table rows, the quote lines, the list items, the
 * containers and the HTML tags. Inline code is left out of the tags, since a placeholder such as
 * `<name>` is translated with the text around it.
 *
 * @param content - Markdown content of the guide
 * @returns Each measure, as text, by name
 */
function docShape(content: string): Record<string, string> {
    const lines = proseLines(content);
    const prose = lines.join("\n");
    const count = (test: (line: string) => boolean) => String(lines.filter(test).length);

    return {
        "heading anchors": [...prose.matchAll(/\{#([A-Za-z0-9_-]+)\}\s*$/gm)]
            .map((m) => m[1])
            .join(),
        "heading levels": [...prose.matchAll(/^(#{1,6}) /gm)].map((m) => m[1].length).join(),
        "code blocks": content
            .split("\n")
            .filter((line) => line.trimStart().startsWith("```"))
            .map((line) => line.trim().slice(3).split(/\s+/)[0])
            .join(),
        links: [...prose.matchAll(/\]\(([^)\s]+)/g)].map((m) => m[1]).join(" "),
        images: [...prose.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]).join(" "),
        "table rows": count((line) => line.startsWith("|")),
        "quote lines": count((line) => line.startsWith(">")),
        "list items": count((line) => /^\s*([-*+]|\d+\.) /.test(line)),
        containers: count((line) => line.startsWith(":::")),
        "html tags": [...prose.replace(/`[^`\n]*`/g, " ").matchAll(/<\/?[A-Za-z][A-Za-z0-9]*/g)]
            .map((m) => m[0])
            .join(),
    };
}

/**
 * Reads the English guide of a doc and checks it against the French one: the front matter holds
 * a title and a description only, the description is not the French one, and the body has the
 * structure of the French guide (anchors, headings, code blocks, links to the English pages of
 * the site, images, tables, quotes, lists, containers and HTML tags) with the same images.
 *
 * @param french - The French doc
 * @param content - Markdown content of the French guide
 * @param images - The images of the French guide
 * @param relativePath - Path of the French guide under docs/, without its extension
 * @returns The English text, content and images of the doc, with the problems found
 */
async function readDocTranslation(
    french: GeneratedDoc,
    content: string,
    images: ContentImage[],
    relativePath: string
) {
    const id = french.id;
    const file = path.join(docsTranslationsSource, `${relativePath}.md`);
    const problems: string[] = [];
    const empty = { problems, text: {} as DocText, content: "", images: [] };

    if (!fs.existsSync(file)) {
        problems.push(`${id}: no English guide, expected docs/en/${relativePath}.md`);
        return empty;
    }

    let parsed;

    try {
        parsed = matter(fs.readFileSync(file, "utf-8"));
    } catch (e) {
        problems.push(`${id}: cannot parse docs/en/${relativePath}.md: ${e}`);
        return empty;
    }

    const meta = parsed.data as Record<string, unknown>;
    const body = parsed.content.trim();
    const keys = Object.keys(meta).sort().join();

    if (keys !== [...translatedDocFields].sort().join()) {
        problems.push(
            `${id}: front matter keys are ${keys || "none"}, expected title and description`
        );
    }
    if (meta.description !== undefined && meta.description === french.description) {
        problems.push(`${id}: the description is the French one`);
    }
    for (const field of translatedDocFields) {
        if (typeof meta[field] !== "string" || !(meta[field] as string).trim()) {
            problems.push(`${id}: no ${field}`);
        }
    }
    if (body.length === 0) problems.push(`${id}: the content is empty`);
    if (body.length > 0 && body === content) problems.push(`${id}: the content is the French one`);

    const wanted = docShape(content);
    const found = docShape(body);
    wanted.links = wanted.links
        .split(" ")
        .map((url) => englishLink(url))
        .join(" ");

    for (const [name, value] of Object.entries(wanted)) {
        if (found[name] !== value) {
            problems.push(`${id}: the ${name} differ from the French guide`);
        }
    }

    const englishImages = await resolveImages(`${id} (en)`, body);
    if (
        englishImages.map((image) => image.ref).join() !== images.map((image) => image.ref).join()
    ) {
        problems.push(`${id}: the images differ from the French guide`);
    }

    const text: DocText = {};
    for (const field of translatedDocFields) {
        const value = meta[field];
        if (typeof value === "string" && value !== french[field]) text[field] = value;
    }

    return { problems, text, content: body, images: englishImages };
}

/**
 * Generates the documentation JSON file from markdown sources.
 * Reads all .md files from the docs directory recursively, parses frontmatter and content,
 * automatically detects category from folder structure, resolves the images placed in the
 * content, sorts by category and order, and outputs to src/data/docs-index.json.
 * The English guides under docs/en/ give a second set of files that only holds what differs: the
 * title and the description of the docs, their content and their images. Every French guide needs
 * an English one and the other way round, so that every page exists in both languages.
 *
 * Structure expected: docs/<category>/<slug>.md, and docs/en/<category>/<slug>.md for its twin
 *
 * @returns Promise that resolves when the file is written
 */
async function generateDocs(): Promise<void> {
    const docs: GeneratedDoc[] = [];
    const contents: Record<string, string> = {};
    const docImages: Record<string, ContentImage[]> = {};
    const docPaths: Record<string, string> = {};

    // Check that the source directory exists
    if (!fs.existsSync(docsSource)) {
        console.error(`Error: ${docsSource} does not exist`);
        process.exit(1);
    }

    // Recursively read all French documentation .md files, the English ones live in docs/en/
    const docFiles = findMarkdownFiles(docsSource, [], docsTranslationsSource);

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
        if (images.length > 0) docImages[docId] = images;
        docPaths[docId] = relativePath.split(path.sep).join("/").replace(/\.md$/, "");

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

    // Read the English guide of every doc, and the ones that have no French guide
    const texts: Record<string, DocText> = {};
    const translatedContents: Record<string, string> = {};
    const translatedImages: Record<string, ContentImage[]> = {};
    const translated = fs.existsSync(docsTranslationsSource)
        ? findMarkdownFiles(docsTranslationsSource).map((file) =>
              path
                  .relative(docsTranslationsSource, file)
                  .split(path.sep)
                  .join("/")
                  .replace(/\.md$/, "")
          )
        : [];
    const problems = translated
        .filter((found) => !Object.values(docPaths).includes(found))
        .map((found) => `docs/en/${found}.md: no French guide at docs/${found}.md`);

    for (const doc of docs) {
        const found = await readDocTranslation(
            doc,
            contents[doc.id] ?? "",
            docImages[doc.id] ?? [],
            docPaths[doc.id]
        );

        problems.push(...found.problems);
        texts[doc.id] = found.text;
        if (found.content) translatedContents[doc.id] = found.content;
        if (found.images.length > 0) translatedImages[doc.id] = found.images;
    }

    if (problems.length > 0) {
        console.error(`Error: the English guides do not match the French ones:`);
        for (const problem of problems) console.error(`  - ${problem}`);
        process.exit(1);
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
    fs.writeFileSync(docsTranslationsOutput, JSON.stringify(texts), "utf-8");
    fs.writeFileSync(docsTranslationsContentOutput, JSON.stringify(translatedContents), "utf-8");
    fs.writeFileSync(docsTranslationsImagesOutput, JSON.stringify(translatedImages), "utf-8");

    console.log(`Generated ${docs.length} docs to ${docsOutput}`);
    console.log(`  - ${docs.filter((d) => d.hasContent).length} with content`);
    console.log(`  - ${Object.keys(translatedContents).length} with English content`);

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

    const twinned: { route: Route; priority: string; changefreq: string }[] = [
        { route: "home", priority: "1.0", changefreq: "weekly" },
        { route: "projects", priority: "0.8", changefreq: "monthly" },
        { route: "contact", priority: "0.7", changefreq: "monthly" },
        { route: "career", priority: "0.7", changefreq: "monthly" },
        { route: "articles", priority: "0.6", changefreq: "monthly" },
        { route: "technologies", priority: "0.6", changefreq: "monthly" },
        { route: "watch", priority: "0.6", changefreq: "monthly" },
        { route: "badges", priority: "0.5", changefreq: "monthly" },
        { route: "certifications", priority: "0.5", changefreq: "monthly" },
        { route: "labs", priority: "0.4", changefreq: "monthly" },
        { route: "legal", priority: "0.3", changefreq: "yearly" },
        { route: "privacy", priority: "0.3", changefreq: "yearly" },
        { route: "help", priority: "0.7", changefreq: "weekly" },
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

    // A project page exists in both languages: the generation fails when only one has content
    for (const project of projects.filter((p) => p.hasContent)) {
        const lastmod = project.lastUpdated ? new Date(project.lastUpdated).toISOString() : now;
        const french = `${baseUrl}/projet/${project.id}/`;
        const english = `${baseUrl}/en/project/${project.id}/`;
        const alternates = { fr: french, en: english, "x-default": french };

        for (const href of [french, english]) {
            urls.push(buildUrlEntry(href, lastmod, "0.7", "monthly", alternates));
        }
    }

    // A veille article exists in both languages: the generation fails when only one has content
    for (const veille of veilles.filter((v) => v.hasContent)) {
        const french = `${baseUrl}/veille/${veille.id}/`;
        const english = `${baseUrl}/en/watch/${veille.id}/`;
        const alternates = { fr: french, en: english, "x-default": french };

        for (const href of [french, english]) {
            urls.push(buildUrlEntry(href, now, "0.6", "monthly", alternates));
        }
    }

    // A documentation page exists in both languages: the generation fails when a guide has no twin
    const helpAddress = (locale: (typeof locales)[number], id: string) =>
        `${baseUrl}${routePath("help", locale)}${id}/`;
    const helpEntries = (id: string, priority: string, changefreq: string) => {
        const french = helpAddress("fr", id);
        const english = helpAddress("en", id);
        const alternates = { fr: french, en: english, "x-default": french };

        for (const href of [french, english]) {
            urls.push(buildUrlEntry(href, now, priority, changefreq, alternates));
        }
    };

    const categories = [...new Set(docs.map((d) => d.category))];
    for (const category of categories) helpEntries(category, "0.5", "weekly");

    for (const doc of docs.filter((d) => d.hasContent)) {
        helpEntries(`${doc.category}/${doc.slug}`, "0.5", "monthly");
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
