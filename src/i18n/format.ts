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
