import { type ComponentType } from "react";
import { Github, Linkedin, Instagram, Facebook } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";

export const EMAIL = "mohamed.elzeney1@gmail.com";

export const WHATSAPP_URL = "https://wa.me/201550815484";

type SocialIcon = ComponentType<{ className?: string; strokeWidth?: number }>;

export const socials: { name: string; href: string; icon: SocialIcon }[] = [
  { name: "GitHub", href: "https://github.com/Mohamedelzeney", icon: Github },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/mohamed-elzeny-83958a33b", icon: Linkedin },
  { name: "Instagram", href: "https://www.instagram.com/mohamed.elzeney/", icon: Instagram },
  { name: "Facebook", href: "https://www.facebook.com/mohamed.elzeney.52?locale=ar_AR", icon: Facebook },
  { name: "WhatsApp", href: WHATSAPP_URL, icon: WhatsAppIcon },
];

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

export const technicalSkills = [
  { name: "HTML", level: 90 },
  { name: "CSS", level: 90 },
  { name: "JavaScript", level: 75 },
  { name: "Responsive Web Design", level: 90 },
  { name: "GitHub", level: 80 },
  { name: "Bootstrap", level: 80 },
];

export const softSkills = [
  "Team Leadership",
  "Communication",
  "Problem Solving",
  "Teamwork & Collaboration",
  "Time Management",
  "Creativity",
  "Attention to Detail",
];

export type Project = {
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
  liveUrl: string;
};

export const projects: Project[] = [
  {
    title: "RE7LA",
    subtitle: "Travel Website",
    description:
      "RE7LA is a modern travel website designed to make discovering and planning your next journey simple and enjoyable in Egypt. The project focuses on creating a clean, responsive, and user-friendly experience that helps users explore destinations, discover new places, and find travel inspiration.",
    tech: ["HTML", "CSS", "JavaScript", "Responsive Web Design"],
    liveUrl: "https://re7la-travel-website.vercel.app/",
  },
];

export const CREDENTIAL_URL =
  "https://credentials.edx.org/credentials/b986aa40e4004d2f894e39b580cb7c78/";
