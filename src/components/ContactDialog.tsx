import { ArrowUpRight, CalendarClock, Copy, Mail, Phone } from "lucide-react";
import { PROFILE } from "../data/profile";
import { BOOK_CALL_MAILTO, CONTACT_MAILTO } from "../lib/mailto";
import { GitHubIcon } from "./BrandIcons";
import { Dialog } from "./Dialog";
import { useUi } from "./UiProvider";

export function ContactLinks({ onCopy }: { onCopy?: (text: string) => void }) {
  return (
    <div className="contact-grid">
      <a className="contact-card contact-card--primary" href={CONTACT_MAILTO}>
        <Mail size={18} aria-hidden="true" />
        <span className="contact-card__label">Email</span>
        <span className="contact-card__value">{PROFILE.email}</span>
      </a>
      <a className="contact-card" href={BOOK_CALL_MAILTO}>
        <CalendarClock size={18} aria-hidden="true" />
        <span className="contact-card__label">Book a call</span>
        <span className="contact-card__value">Request a time by email</span>
      </a>
      <a className="contact-card" href={PROFILE.phoneHref}>
        <Phone size={18} aria-hidden="true" />
        <span className="contact-card__label">Phone</span>
        <span className="contact-card__value">{PROFILE.phone}</span>
      </a>
      <a className="contact-card" href={PROFILE.github} target="_blank" rel="noopener noreferrer">
        <GitHubIcon size={18} />
        <span className="contact-card__label">GitHub <ArrowUpRight size={12} aria-hidden="true" /></span>
        <span className="contact-card__value">github.com/abrhamhabtu</span>
      </a>
      {onCopy && (
        <button type="button" className="contact-copy" onClick={() => onCopy(PROFILE.email)}>
          <Copy size={14} aria-hidden="true" /> Copy email address
        </button>
      )}
    </div>
  );
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function ContactDialog() {
  const { contactOpen, setContactOpen, toast } = useUi();
  return (
    <Dialog
      open={contactOpen}
      onClose={() => setContactOpen(false)}
      title="Let’s talk autonomy"
      description="Targeting fleet-autonomy, fleet-management and AV software roles — Tesla first, open to Waymo, Zoox and the rest of the field. Email is fastest."
      size="sm"
    >
      <ContactLinks
        onCopy={async (text) => {
          toast((await copyText(text)) ? "Email address copied" : "Couldn’t copy — select it instead");
        }}
      />
    </Dialog>
  );
}
