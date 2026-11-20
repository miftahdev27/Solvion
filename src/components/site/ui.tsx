import Link from "next/link";
import type { ReactNode } from "react";

export function Icon({ name, className = "size-4" }: { name: string; className?: string }) {
  const p = { className, fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24", "aria-hidden": true };
  switch (name) {
    case "arrow":
      return (<svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
    case "arrow-ur":
      return (<svg {...p}><path d="M7 17 17 7M8 7h9v9" /></svg>);
    case "sun":
      return (<svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
    case "moon":
      return (<svg {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>);
    case "close":
      return (<svg {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
    case "menu":
      return (<svg {...p}><path d="M4 8h16M4 16h16" /></svg>);
    case "mail":
      return (<svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>);
    case "whatsapp":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      );
    case "facebook":
      return (<svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M13.5 22v-8h2.7l.5-3.200h-3.200V8.700c0-.9.400-1.700 1.800-1.700h1.500V4.200S15.500 4 14.300 4c-2.600 0-4.100 1.500-4.100 4.300v2.500H7.500V14h2.700v8h3.300Z" /></svg>);
    case "linkedin":
      return (<svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M5.400 8.700H2.300V20h3.100V8.700ZM3.900 3.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600ZM20 13.400c0-3-1.600-4.900-4.200-4.900-1.400 0-2.300.7-2.800 1.400V8.700H10V20h3.100v-6.100c0-1.600.7-2.600 2-2.600s1.800 1 1.800 2.500V20H20v-6.600Z" /></svg>);
    case "instagram":
      return (<svg {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.500" cy="6.500" r=".6" fill="currentColor" /></svg>);
    case "x":
      return (<svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M17.800 3h3l-6.600 7.500L22 21h-6l-4.800-6.200L5.700 21h-3l7-8L2.200 3h6.200l4.300 5.700L17.800 3Zm-1 16.200h1.700L7.300 4.700H5.500l11.300 14.500Z" /></svg>);
    case "youtube":
      return (<svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M21.600 7.200a2.600 2.600 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.600 2.600 0 0 0 2.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.600 2.600 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.600 2.600 0 0 0 1.800-1.800c.4-1.600.4-4.800.4-4.800s0-3.200-.4-4.800ZM10 15V9l5.200 3L10 15Z" /></svg>);
    case "github":
      return (<svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-3.200 19.500c.5.1.7-.2.7-.5v-1.800c-2.800.6-3.400-1.200-3.400-1.200-.5-1.200-1.100-1.500-1.100-1.500-.9-.6.100-.6.100-.6 1 .1 1.500 1 1.500 1 .9 1.500 2.400 1.100 2.900.8.1-.7.400-1.100.7-1.400-2.200-.3-4.600-1.100-4.600-5 0-1.100.4-2 1-2.700-.1-.3-.4-1.300.1-2.700 0 0 .8-.3 2.800 1a9.600 9.600 0 0 1 5 0c1.900-1.300 2.800-1 2.800-1 .5 1.400.2 2.400.1 2.700.6.700 1 1.600 1 2.700 0 3.900-2.400 4.700-4.600 5 .4.300.7.900.7 1.900v2.800c0 .3.200.6.700.5A10 10 0 0 0 12 2Z" /></svg>);
    default:
      return null;
  }
}

type BtnProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline" | "inverse" | "ghost-inv";
  external?: boolean;
  className?: string;
  arrow?: boolean;
};

const base =
  "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[0.95rem] font-medium transition-all duration-300 active:scale-[0.97]";
const variants = {
  primary: "bg-fg text-bg hover:opacity-85",
  outline: "border border-line text-fg hover:border-fg hover:bg-fg hover:text-bg",
  inverse: "bg-inv-fg text-inv hover:opacity-85",
  "ghost-inv": "border border-inv-fg/30 text-inv-fg hover:border-inv-fg hover:bg-inv-fg hover:text-inv",
};

export function ButtonLink({ href, children, variant = "primary", external, className = "", arrow }: BtnProps) {
  const cls = `${base} ${variants[variant]} ${className}`;
  const inner = (
    <>
      {children}
      {arrow && <Icon name="arrow" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />}
    </>
  );
  if (external || /^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={cls} target={external || href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

export function SectionHead({ eyebrow, title, intro, center }: { eyebrow?: string; title?: string; intro?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
      {title && <h2 className="h2">{title}</h2>}
      {intro && <p className={`lead mt-5 ${center ? "mx-auto" : ""}`}>{intro}</p>}
    </div>
  );
}
