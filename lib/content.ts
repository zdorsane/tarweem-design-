/**
 * TAKWEEN DESIGN — single source of truth for all site copy.
 *
 * ⚠️  No official business documentation was supplied with this project.
 * Every item tagged `PLACEHOLDER` below is editable starter copy written to
 * fit a design studio — it is NOT verified business information. Replace each
 * one with real facts before launch. Search the codebase for "PLACEHOLDER".
 *
 * Intentionally left empty (never fabricated): testimonials, statistics,
 * client names, social links. Components hide themselves when these are empty.
 */

import type { LucideIcon } from "lucide-react";
import { Fingerprint, PenTool, MonitorSmartphone, Package, Megaphone, Clapperboard } from "lucide-react";

export const site = {
  name: "Takween Design",
  shortName: "Takween",
  // Explicit URL wins; on Vercel, fall back to the project's production domain.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  // PLACEHOLDER — positioning line
  tagline: "Design that gives form to ideas.",
  // PLACEHOLDER — meta description
  description:
    "Takween Design is a creative design studio shaping brand identities, digital experiences and visual communication with clarity, precision and character.",
  locale: "en_US",
  contact: {
    // PLACEHOLDER — replace with the real contact details (set to "" to hide a line)
    email: "hello@takween-design.com",
    phone: "",
    location: "",
    hours: "",
  },
  // Add real profiles only, e.g. { label: "Instagram", href: "https://instagram.com/…" }
  socials: [] as { label: string; href: string }[],
};

export const nav = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export const hero = {
  eyebrow: "Creative design studio",
  // Rendered line by line with a masked reveal. PLACEHOLDER — headline
  // Line 1 ends with a rotating handwritten word. PLACEHOLDER — headline
  headlineStart: "We give",
  rotatingWords: ["form", "life", "colour", "voice"],
  headlineEnd: "to bold ideas.",
  // PLACEHOLDER
  description:
    "Brand identities, digital experiences and visual systems — crafted with strategy, precision and a distinctive point of view.",
  primaryCta: { label: "Start a project", href: "#contact" },
  secondaryCta: { label: "Explore our work", href: "#work" },
  // Disciplines in the marquee — keep in sync with `services`
  marquee: ["Brand identity", "Graphic design", "Web & digital", "Packaging", "Social content", "Motion"],
};

export const about = {
  eyebrow: "About the studio",
  // Factual: "takween" (تكوين) is Arabic for formation / genesis / creation.
  title: "Takween — the art of giving form.",
  meaning:
    "In Arabic, takween (⁨تكوين⁩) means formation — the moment something takes shape. It is the idea our studio is built around.",
  // PLACEHOLDER
  intro:
    "Takween Design is a creative studio that turns intentions into clear, memorable visual systems. We work closely with founders, teams and institutions to design brands and experiences that feel considered from the first glance to the last detail.",
  // PLACEHOLDER
  mission: {
    title: "Mission",
    text: "To help ambitious brands communicate with clarity and character through design that is purposeful, consistent and built to last.",
  },
  // PLACEHOLDER
  vision: {
    title: "Vision",
    text: "To be the reference studio for thoughtful, high-craft design — where every project leaves a brand stronger than we found it.",
  },
  // PLACEHOLDER
  values: [
    { title: "Clarity", text: "Simple ideas, sharply expressed." },
    { title: "Craft", text: "Precision in every pixel and proportion." },
    { title: "Partnership", text: "Close collaboration, honest dialogue." },
    { title: "Longevity", text: "Design systems that grow with you." },
  ],
};

export type Service = {
  id: string;
  title: string;
  icon: LucideIcon;
  summary: string;
  deliverables: string[];
};

// PLACEHOLDER — confirm the studio's actual service list
export const services: Service[] = [
  {
    id: "brand-identity",
    title: "Brand identity",
    icon: Fingerprint,
    summary: "Logos, visual languages and brand guidelines that give your organisation a coherent, recognisable presence.",
    deliverables: ["Logo & mark design", "Colour & type systems", "Brand guidelines", "Stationery"],
  },
  {
    id: "graphic-design",
    title: "Graphic design",
    icon: PenTool,
    summary: "Editorial, print and communication design — from brochures and reports to posters and signage.",
    deliverables: ["Print & editorial", "Corporate documents", "Posters & signage", "Event materials"],
  },
  {
    id: "web-digital",
    title: "Web & digital",
    icon: MonitorSmartphone,
    summary: "Websites and digital interfaces designed for clarity, performance and a seamless experience on every screen.",
    deliverables: ["UI / UX design", "Websites & landing pages", "Design systems", "Prototypes"],
  },
  {
    id: "packaging",
    title: "Packaging",
    icon: Package,
    summary: "Packaging that stands out on the shelf and tells your product's story the moment it is picked up.",
    deliverables: ["Packaging systems", "Labels", "Product ranges", "Print-ready files"],
  },
  {
    id: "social-content",
    title: "Social content",
    icon: Megaphone,
    summary: "Consistent, on-brand visual content and templates that keep your social channels sharp and recognisable.",
    deliverables: ["Content templates", "Campaign visuals", "Art direction", "Brand kits"],
  },
  {
    id: "motion",
    title: "Motion design",
    icon: Clapperboard,
    summary: "Animated logos, explainers and motion assets that bring your identity to life across digital channels.",
    deliverables: ["Logo animation", "Social motion", "Explainer videos", "Presentation motion"],
  },
];

export type Project = {
  id: string;
  title: string;
  category: string;
  year?: string;
  description: string;
  /** Visual composition used until real imagery is supplied. */
  cover: "orbit" | "grid" | "stack" | "wave" | "type" | "arc";
  /** Set an image path (e.g. "/images/work/project-1.jpg") to use a real cover. */
  image?: string;
  /** Marks the slot as a placeholder; shows a discreet "Sample" tag on the site. */
  placeholder: boolean;
};

// PLACEHOLDER — no real projects were supplied. These are original concept
// visuals (visible "Concept" tag), not client work. Replace with real case studies.
export const projects: Project[] = [
  { id: "p1", title: "Identity system", category: "Brand identity", description: "Concept visual for a brand identity: logo mark, stationery and a colour system working together. A real case study will replace this slot.", cover: "orbit", placeholder: true },
  { id: "p2", title: "Website & app", category: "Web & digital", description: "Concept visual for a digital experience: responsive website and mobile interface built on one design system. A real case study will replace this slot.", cover: "grid", placeholder: true },
  { id: "p3", title: "Product range", category: "Packaging", description: "Concept visual for a packaging range: bottles and boxes sharing a recognisable visual language. A real case study will replace this slot.", cover: "stack", placeholder: true },
  { id: "p4", title: "Editorial layout", category: "Graphic design", description: "Concept visual for an editorial project: magazine spread with a bold typographic grid. A real case study will replace this slot.", cover: "type", placeholder: true },
  { id: "p5", title: "Social campaign", category: "Social content", description: "Concept visual for a social campaign: feed design and post templates. A real case study will replace this slot.", cover: "wave", placeholder: true },
  { id: "p6", title: "Logo in motion", category: "Motion design", description: "Concept visual for a motion project: an animated mark, frame by frame. A real case study will replace this slot.", cover: "arc", placeholder: true },
];

// PLACEHOLDER — differentiators phrased as commitments, not claims.
export const whyUs = {
  eyebrow: "Why Takween",
  title: "Considered design, from first idea to final detail.",
  points: [
    { title: "Strategy before style", text: "Every visual decision starts from your goals, your audience and what makes you different." },
    { title: "Obsessive craft", text: "Typography, spacing, colour, motion — we refine until every detail earns its place." },
    { title: "One dedicated team", text: "You work directly with the designers shaping your project, with clear communication throughout." },
    { title: "Systems that scale", text: "We deliver organised files and guidelines so your brand stays consistent as it grows." },
  ],
  process: [
    { step: "01", title: "Discover", text: "We listen, research and define the brief together." },
    { step: "02", title: "Define", text: "We shape the strategy and creative direction." },
    { step: "03", title: "Design", text: "We craft, iterate and refine with your feedback." },
    { step: "04", title: "Deliver", text: "We hand over polished assets and guidelines." },
  ],
};

export type Testimonial = { quote: string; name: string; role?: string; company?: string };

// Authentic testimonials only. Leave empty until real, approved quotes exist —
// the Testimonials section is hidden automatically while this is empty.
export const testimonials: Testimonial[] = [];

export const contact = {
  eyebrow: "Contact",
  title: "Let's shape your next project.",
  // PLACEHOLDER
  text: "Tell us about your brand, your goals and your timeline. We'll get back to you to discuss how we can help.",
};

export const cta = {
  // PLACEHOLDER
  title: "Have an idea that deserves form?",
  button: { label: "Start a project", href: "#contact" },
};
