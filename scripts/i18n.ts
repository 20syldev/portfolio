import * as fs from "fs";
import * as path from "path";

import { defaultLocale, locales } from "../src/i18n/config";
import { placeholder } from "../src/i18n/format";

const messagesDir = path.join(process.cwd(), "src", "messages");
const catalogFile = path.join(process.cwd(), "src", "i18n", "catalog.ts");

/**
 * Lists the namespaces of a language, one per JSON file.
 *
 * @param locale - Language folder to read
 * @returns The sorted namespace names, empty when the folder does not exist
 */
function namespacesOf(locale: string): string[] {
    const dir = path.join(messagesDir, locale);
    if (!fs.existsSync(dir)) return [];
    return fs
        .readdirSync(dir)
        .filter((file) => file.endsWith(".json"))
        .map((file) => file.slice(0, -".json".length))
        .sort();
}

/**
 * Reads the dictionary of a namespace.
 *
 * @param locale - Language of the dictionary
 * @param namespace - Namespace to read
 * @returns The messages by key, as written in the file
 */
function readDictionary(locale: string, namespace: string): Record<string, unknown> {
    const file = path.join(messagesDir, locale, `${namespace}.json`);
    try {
        return JSON.parse(fs.readFileSync(file, "utf-8"));
    } catch (error) {
        throw new Error(`${file} is not valid JSON: ${(error as Error).message}`);
    }
}

/**
 * Lists the placeholder names of a message.
 *
 * @param message - Message that may hold {name} placeholders
 * @returns The sorted names, one per placeholder
 */
function placeholdersOf(message: string): string[] {
    return [...message.matchAll(placeholder)].map((match) => match[1]).sort();
}

/**
 * Compares the dictionaries of every language with the French ones, which are the source.
 * It fails the build on a missing or extra namespace or key, an empty or non-text message, a
 * placeholder that differs, and a file that the catalog does not import.
 *
 * @returns Nothing, the process exits with an error when a dictionary is wrong
 */
export function checkMessages(): void {
    const problems: string[] = [];
    const source = namespacesOf(defaultLocale);
    const catalog = fs.readFileSync(catalogFile, "utf-8");

    for (const locale of locales) {
        const own = namespacesOf(locale);

        for (const namespace of source) {
            if (!own.includes(namespace))
                problems.push(`${locale}: namespace ${namespace} is missing`);
        }

        for (const namespace of own) {
            if (!source.includes(namespace)) {
                problems.push(`${locale}: namespace ${namespace} has no ${defaultLocale} source`);
            }
            if (!catalog.includes(`@/messages/${locale}/${namespace}.json`)) {
                problems.push(`${locale}/${namespace}.json is not imported by the catalog`);
            }
        }
    }

    for (const namespace of source) {
        const reference = readDictionary(defaultLocale, namespace);

        for (const locale of locales) {
            if (!namespacesOf(locale).includes(namespace)) continue;
            const dictionary = readDictionary(locale, namespace);
            const where = `${locale}/${namespace}`;

            for (const key of Object.keys(reference)) {
                if (!(key in dictionary)) problems.push(`${where}: key ${key} is missing`);
            }

            for (const [key, message] of Object.entries(dictionary)) {
                if (!(key in reference))
                    problems.push(`${where}: key ${key} has no ${defaultLocale} source`);
                if (typeof message !== "string" || !message.trim()) {
                    problems.push(`${where}: key ${key} is not a text`);
                    continue;
                }

                const expected = reference[key];
                if (typeof expected !== "string") continue;
                if (placeholdersOf(message).join() !== placeholdersOf(expected).join()) {
                    problems.push(
                        `${where}: key ${key} does not have the placeholders of ${defaultLocale}`
                    );
                }
            }
        }
    }

    if (problems.length > 0) {
        console.error(`Messages are out of step:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
        process.exit(1);
    }

    console.log(`Checked ${source.length} namespaces in ${locales.length} languages`);
}
