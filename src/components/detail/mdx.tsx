"use client";

import { Check, Copy } from "lucide-react";
import {
    Children,
    type ComponentPropsWithoutRef,
    isValidElement,
    type ReactElement,
    type ReactNode,
    useRef,
    useState,
} from "react";
import type { ExtraProps } from "react-markdown";

import { useDragScroll } from "@/hooks/scroll";
import { useT } from "@/i18n/provider";
import { linkStyles, linkTint } from "@/lib/styles";
import { cn } from "@/lib/utils";

import { Row } from "./showcase";

/**
 * Extracts custom identifier from markdown heading (format: Title {#id}).
 *
 * @param children - Heading content to parse
 * @returns Object containing extracted id and text without identifier
 */
function parseHeadingId(children: ReactNode): { id: string | null; text: ReactNode } {
    if (typeof children === "string") {
        const match = children.match(/^(.+?)\s*\{#([a-z0-9-]+)\}\s*$/i);
        if (match) {
            return { id: match[2], text: match[1].trim() };
        }
    }
    // Handle array of children (e.g., text + other elements)
    if (Array.isArray(children)) {
        const lastChild = children[children.length - 1];
        if (typeof lastChild === "string") {
            const match = lastChild.match(/^(.+?)\s*\{#([a-z0-9-]+)\}\s*$/i);
            if (match) {
                return {
                    id: match[2],
                    text: [...children.slice(0, -1), match[1].trim()],
                };
            }
        }
    }
    return { id: null, text: children };
}

/**
 * Tells an image of the site, written with a path from the root, from a remote one.
 *
 * @param node - Child of a paragraph in the markdown tree
 * @returns True for a local image
 */
function isLocalImage(node: NonNullable<ExtraProps["node"]>["children"][number]): boolean {
    if (node.type !== "element" || node.tagName !== "img") return false;
    return String(node.properties.src).startsWith("/");
}

/**
 * Paragraph that renders no <p> around a lone image or a row of local ones.
 * Images on consecutive lines form such a row, captioned by an italic line that closes it.
 *
 * @param props - Component props
 * @param props.children - Paragraph content
 * @param props.node - Markdown node, read to detect a paragraph made of images
 * @returns The paragraph, its bare image, or the row of its images
 */
function Paragraph({ children, node, ...props }: ComponentPropsWithoutRef<"p"> & ExtraProps) {
    const nodes = node?.children.filter((c) => c.type !== "text" || c.value.trim()) ?? [];
    if (nodes.length === 1 && nodes[0].type === "element" && nodes[0].tagName === "img") {
        return <>{children}</>;
    }

    const last = nodes.at(-1);
    const captioned = last?.type === "element" && last.tagName === "em";
    const images = captioned ? nodes.slice(0, -1) : nodes;

    if (images.length > 1 && images.every(isLocalImage)) {
        const elements = Children.toArray(children).filter((child) => isValidElement(child));
        const caption = captioned
            ? (elements.pop() as ReactElement<{ children: ReactNode }>).props.children
            : undefined;

        return <Row caption={caption}>{elements}</Row>;
    }

    return (
        <p className="text-muted-foreground leading-7 mb-4 last:mb-0" {...props}>
            {children}
        </p>
    );
}

export const mdxComponents = {
    h2: ({ children, ...props }: ComponentPropsWithoutRef<"h2">) => {
        const { id, text } = parseHeadingId(children);
        return (
            <h2
                id={id ?? undefined}
                className="text-2xl font-semibold mt-10 mb-4 pt-6 border-t border-border first:border-t-0 first:mt-0 first:pt-0"
                {...props}
            >
                <span className="target-mark">{text}</span>
            </h2>
        );
    },
    h3: ({ children, ...props }: ComponentPropsWithoutRef<"h3">) => {
        const { id, text } = parseHeadingId(children);
        return (
            <h3
                id={id ?? undefined}
                className="text-lg font-medium mt-6 mb-3 first:mt-0"
                {...props}
            >
                <span className="target-mark">{text}</span>
            </h3>
        );
    },
    h4: ({ children, ...props }: ComponentPropsWithoutRef<"h4">) => {
        const { id, text } = parseHeadingId(children);
        return (
            <h4 id={id ?? undefined} className="text-base font-medium mt-4 mb-2" {...props}>
                <span className="target-mark">{text}</span>
            </h4>
        );
    },
    h5: ({ children, ...props }: ComponentPropsWithoutRef<"h5">) => {
        const { id, text } = parseHeadingId(children);
        return (
            <h5 id={id ?? undefined} className="text-sm font-medium mt-4 mb-2" {...props}>
                <span className="target-mark">{text}</span>
            </h5>
        );
    },
    p: Paragraph,
    ul: ({ children, ...props }: ComponentPropsWithoutRef<"ul">) => (
        <ul className="list-disc list-inside space-y-2 mb-4 text-muted-foreground" {...props}>
            {children}
        </ul>
    ),
    ol: ({ children, ...props }: ComponentPropsWithoutRef<"ol">) => (
        <ol className="list-decimal list-inside space-y-2 mb-4 text-muted-foreground" {...props}>
            {children}
        </ol>
    ),
    li: ({ children, ...props }: ComponentPropsWithoutRef<"li">) => (
        <li className="leading-7 [&>p]:mb-0 [&>p]:inline" {...props}>
            {children}
        </li>
    ),
    strong: ({ children, ...props }: ComponentPropsWithoutRef<"strong">) => (
        <strong className="text-foreground font-medium" {...props}>
            {children}
        </strong>
    ),
    a: ({ children, href, ...props }: ComponentPropsWithoutRef<"a">) => {
        const anchor = href?.startsWith("#");
        return (
            <a
                href={href}
                target={anchor ? undefined : "_blank"}
                rel={anchor ? undefined : "noopener noreferrer"}
                className={linkStyles}
                style={linkTint(children, href)}
                {...props}
            >
                {children}
            </a>
        );
    },
    table: function Table({ children, ...props }: ComponentPropsWithoutRef<"table">) {
        const ref = useRef<HTMLDivElement>(null);
        useDragScroll(ref, false);
        return (
            <div ref={ref} className="overflow-x-auto mb-6 rounded-lg border border-border">
                <table className="w-full text-sm" {...props}>
                    {children}
                </table>
            </div>
        );
    },
    thead: ({ children, ...props }: ComponentPropsWithoutRef<"thead">) => (
        <thead className="bg-muted/50" {...props}>
            {children}
        </thead>
    ),
    th: ({ children, ...props }: ComponentPropsWithoutRef<"th">) => (
        <th className="text-left p-3 font-medium border-b border-border" {...props}>
            {children}
        </th>
    ),
    td: ({ children, ...props }: ComponentPropsWithoutRef<"td">) => (
        <td className="p-3 border-b border-border" {...props}>
            {children}
        </td>
    ),
    tr: ({ children, ...props }: ComponentPropsWithoutRef<"tr">) => (
        <tr className="last:[&>td]:border-b-0" {...props}>
            {children}
        </tr>
    ),
    img: ({ src, alt, ...props }: ComponentPropsWithoutRef<"img">) => (
        <figure className="my-6">
            <img
                src={src}
                alt={alt}
                className="rounded-lg border border-border shadow-sm max-w-full"
                {...props}
            />
            {alt && (
                <figcaption className="text-center text-xs text-muted-foreground mt-2">
                    {alt}
                </figcaption>
            )}
        </figure>
    ),
    code: ({ children, className, ...props }: ComponentPropsWithoutRef<"code">) => {
        const isInline = !className;
        if (isInline) {
            return (
                <code
                    className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-foreground"
                    {...props}
                >
                    {children}
                </code>
            );
        }
        return (
            <code className={cn("font-mono text-sm", className)} {...props}>
                {children}
            </code>
        );
    },
    pre: function Pre({ children, ...props }: ComponentPropsWithoutRef<"pre">) {
        const t = useT("detail");
        const ref = useRef<HTMLPreElement>(null);
        const [copied, setCopied] = useState(false);
        useDragScroll(ref, false);

        const handleCopy = () => {
            const text = ref.current?.textContent ?? "";
            navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        };

        return (
            <div className="relative group mb-6">
                <pre
                    ref={ref}
                    className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono border border-border [&>code]:p-0 [&>code]:bg-transparent [&>code]:rounded-none"
                    {...props}
                >
                    {children}
                </pre>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="absolute top-2 right-2 p-1.5 rounded-md bg-background/80 border border-border text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground transition-all cursor-pointer"
                    aria-label={t("copy")}
                >
                    {copied ? (
                        <Check className="h-3.5 w-3.5 text-green-500" />
                    ) : (
                        <Copy className="h-3.5 w-3.5" />
                    )}
                </button>
            </div>
        );
    },
    blockquote: ({ children, ...props }: ComponentPropsWithoutRef<"blockquote">) => (
        <blockquote
            className="border-l-4 border-primary pl-4 italic text-muted-foreground my-4"
            {...props}
        >
            {children}
        </blockquote>
    ),
    hr: ({ ...props }: ComponentPropsWithoutRef<"hr">) => (
        <hr className="my-8 border-border" {...props} />
    ),
    div: ({ children, className, ...props }: ComponentPropsWithoutRef<"div">) => (
        <div className={className} {...props}>
            {children}
        </div>
    ),
};
