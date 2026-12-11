import { Facebook, Instagram, MessageCircle, Music2, Youtube } from "lucide-react";
import { socialLinks } from "@/lib/data";

export function SocialIcon({ icon }: { icon: string }) {
  if (icon === "instagram") return <Instagram size={16} />;
  if (icon === "facebook") return <Facebook size={16} />;
  if (icon === "tiktok") return <Music2 size={16} />;
  if (icon === "youtube") return <Youtube size={16} />;
  if (icon === "whatsapp") return <MessageCircle size={16} />;
  return <span style={{ fontSize: 15, fontWeight: 700, lineHeight: 1 }}>•</span>;
}

export function SocialLinks({ className = "" }: { className?: string }) {
  return <div className={className}>{socialLinks.map((social) => <a key={social.name} href={social.href} target="_blank" rel="noreferrer" aria-label={social.name}><SocialIcon icon={social.icon} /></a>)}</div>;
}
