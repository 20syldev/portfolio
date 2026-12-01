interface ShineProps {
    children: string;
    className?: string;
}

/**
 * Text crossed by a highlight band on a loop.
 * A window clipped to the band slides over the text while a twin copy slides the other way inside
 * it, so only transforms animate and the effect stays on the compositor.
 */
export function Shine({ children, className = "" }: ShineProps) {
    return (
        <span className={`animate-shine ${className}`}>
            {children}
            <span className="shine-win" aria-hidden="true" data-text={children} />
        </span>
    );
}
