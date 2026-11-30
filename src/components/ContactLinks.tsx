import { site } from "@/data/site";
import { Arrow } from "./Arrow";

export function ContactLinks() {
  return (
    <div className="contact-links">
      <a href={`mailto:${site.owner.email}`} className="contact-link">
        <span>
          <span className="contact-name">{site.owner.name}</span>
          <span className="contact-email">{site.owner.email}</span>
        </span>
        <Arrow diagonal />
      </a>
      {site.socialLinks.map((link) => (
        <a key={link.href} href={link.href} className="contact-link" rel="me">
          <span className="contact-name">{link.label}</span>
          <Arrow diagonal />
        </a>
      ))}
    </div>
  );
}
