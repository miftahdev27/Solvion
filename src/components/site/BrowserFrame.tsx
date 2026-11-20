import type { ReactNode } from "react";

/** Realistic browser-window framing. Image area is 16:10. Empty = intentional placeholder. */
export function BrowserFrame({
  src,
  alt = "",
  label,
  placeholderText,
  className = "",
  priority = false,
  children,
}: {
  src?: string;
  alt?: string;
  label?: string;
  placeholderText?: string;
  className?: string;
  priority?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={`overflow-hidden rounded-[10px] border border-line bg-card ${className}`}>
      <div className="flex h-7 items-center gap-3 border-b border-line bg-surface px-3 sm:h-8">
        <div className="flex gap-1.5" aria-hidden>
          <i className="size-2 rounded-full bg-fg/15" />
          <i className="size-2 rounded-full bg-fg/15" />
          <i className="size-2 rounded-full bg-fg/15" />
        </div>
        <div className="mx-auto flex h-4 w-[55%] max-w-64 items-center justify-center truncate rounded-full bg-bg px-3 text-[9px] text-muted sm:h-[18px] sm:text-[10px]">
          {label || "\u00a0"}
        </div>
        <div className="w-9" aria-hidden />
      </div>
      <div className="relative aspect-[16/10] overflow-hidden bg-surface">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="size-full object-cover object-top transition-transform duration-700 ease-out group-hover/frame:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col gap-3 p-[6%]" aria-hidden>
            <div className="skeleton-line h-[7%] w-[28%] rounded-sm" />
            <div className="skeleton-line h-[16%] w-[70%] rounded-sm" />
            <div className="skeleton-line h-[5%] w-[48%] rounded-sm" />
            <div className="mt-auto grid h-[38%] grid-cols-3 gap-3">
              <div className="rounded-sm border border-line" />
              <div className="rounded-sm border border-line" />
              <div className="rounded-sm border border-line" />
            </div>
            {placeholderText && (
              <span className="absolute right-3 top-3 text-[9px] uppercase tracking-[0.14em] text-muted/70">{placeholderText}</span>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
