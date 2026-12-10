export type Values = Record<string, string | number>;

export const placeholder = /\{(\w+)\}/g;

/**
 * Fills the placeholders of a message with their values.
 * A placeholder without a value is left as it is, so that the gap shows up on the page.
 *
 * @param template - Message with {name} placeholders
 * @param values - Value of each placeholder, by name
 * @returns The message with its placeholders replaced
 */
export function format(template: string, values?: Values): string {
    if (!values) return template;
    return template.replace(placeholder, (match, name: string) =>
        Object.hasOwn(values, name) ? String(values[name]) : match
    );
}

/**
 * Reads one message of a dictionary and fills its placeholders.
 * A missing key throws, so that the gap fails the build instead of reaching the page.
 *
 * @param dictionary - Messages of a namespace, or undefined when the namespace was not loaded
 * @param name - Name of the namespace, for the error message
 * @param key - Key of the message
 * @param values - Value of each placeholder, by name
 * @returns The message with its placeholders replaced
 */
export function lookup(
    dictionary: Record<string, string> | undefined,
    name: string,
    key: string,
    values?: Values
): string {
    const message = dictionary?.[key];
    if (message === undefined) throw new Error(`Missing message ${name}.${key}`);
    return format(message, values);
}
