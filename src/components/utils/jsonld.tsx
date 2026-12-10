interface JsonLdProps {
    data: object;
}

/**
 * Renders structured data as a JSON-LD script, with the angle brackets escaped.
 *
 * @param props - JSON-LD props
 * @param props.data - Schema.org object to serialize
 * @returns The rendered script element
 */
export function JsonLd({ data }: JsonLdProps) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
        />
    );
}
