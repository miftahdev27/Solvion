import { Icon } from "./ui";

export function WhatsAppFloat({ href, label }: { href: string; label: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="fixed bottom-4 right-4 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(37,211,102,0.45)] transition-transform duration-300 hover:scale-110 active:scale-95 sm:bottom-6 sm:right-6"
    >
      <span className="wa-ring absolute inset-0 rounded-full bg-[#25D366]" aria-hidden />
      <Icon name="whatsapp" className="relative size-7" />
    </a>
  );
}
