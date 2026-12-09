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
import { Fingerprint, Package, Printer } from "lucide-react";

export const site = {
  name: "Takween Design",
  shortName: "Takween",
  // Explicit URL wins; production uses the official domain; previews/local fall back sensibly.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_ENV === "production"
      ? "https://takween-design.com"
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000"),
  // PLACEHOLDER — positioning line
  tagline: "Design that gives form to ideas.",
  // PLACEHOLDER — meta description
  description:
    "Takween Design is a creative design studio specialised in logo & branding, packaging, and print & advertising — crafted with clarity, precision and character.",
  locale: "en_US",
  contact: {
    // Supplied by the client (set a value to "" to hide a line)
    email: "abdoumoumendz@gmail.com",
    phone: "0797 63 02 79",
    phoneHref: "+213797630279", // international format for tel: links (Algeria)
    location: "",
    hours: "",
  },
  // Add the exact profile URL to show the Instagram icon in the footer and contact section, e.g.
  // { label: "Instagram", href: "https://www.instagram.com/<handle>/" }
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61577817265183" },
  ] as { label: "Instagram" | "Facebook" | "Behance" | "LinkedIn"; href: string }[],
};

export const nav = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Inspiration", href: "#inspiration" },
  { label: "Contact", href: "#contact" },
];

/** Entry point of the designer services marketplace (sign in / sign up, French by default). */
export const marketplace = { label: "Marketplace", href: "/fr/inspiration" };

export const hero = {
  eyebrow: "Creative design studio",
  // Rendered line by line with a masked reveal. PLACEHOLDER — headline
  // Line 1 ends with a rotating handwritten word. PLACEHOLDER — headline
  headlineStart: "We give",
  rotatingWords: ["form", "life", "colour", "voice"],
  headlineEnd: "to bold ideas.",
  // PLACEHOLDER
  description:
    "Logos, brand identities, packaging and print — crafted with strategy, precision and a distinctive point of view.",
  primaryCta: { label: "Start a project", href: "#contact" },
  secondaryCta: { label: "Explore inspiration", href: "#inspiration" },
  // Disciplines in the marquee — keep in sync with `services`
  marquee: ["Logo & Branding", "Packaging", "Print & Advertising"],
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

// The studio's three service categories (confirmed by the client).
// Descriptions and deliverables are starter copy — PLACEHOLDER, adjust freely.
export const services: Service[] = [
  {
    id: "branding",
    title: "Logo & Branding",
    icon: Fingerprint,
    summary: "Logos and complete brand identities that make your business recognisable, credible and consistent everywhere it appears.",
    deliverables: ["Logo design", "Visual identity", "Colour & typography", "Brand guidelines", "Business cards & stationery", "Brand mockups"],
  },
  {
    id: "packaging",
    title: "Packaging",
    icon: Package,
    summary: "Packaging that stands out on the shelf, tells your product's story and turns a first glance into a purchase.",
    deliverables: ["Packaging design", "Labels & stickers", "Product ranges", "Boxes & pouches", "3D mockups", "Print-ready files"],
  },
  {
    id: "print-advertising",
    title: "Print & Advertising",
    icon: Printer,
    summary: "Print and advertising visuals that capture attention and communicate clearly — from flyers to large-format campaigns.",
    deliverables: ["Flyers & brochures", "Posters & roll-ups", "Catalogues & menus", "Billboards & signage", "Social media ads", "Campaign visuals"],
  },
];

/** Category names used to group portfolio projects — one per service. */
export const workCategories = services.map((s) => s.title);

export type Project = {
  id: string;
  title: string;
  category: string;
  year?: string;
  description: string;
  /** Visual composition used until real imagery is supplied. */
  cover: "orbit" | "grid" | "stack" | "wave" | "type" | "arc" | "pouch" | "logos" | "tea" | "poster";
  /**
   * Real artwork: put the file in /public/images/work/ and set e.g. "/images/work/logo-01.jpg".
   * Only add work Takween Design actually created (it is shown as studio work).
   */
  image?: string;
  /** Alt text describing the real image (required when `image` is set). */
  imageAlt?: string;
  /** Marks the slot as a placeholder; shows a discreet "Concept" tag on the site. */
  placeholder: boolean;
};

// Concept projects for invented brands (AI-generated mockup photos, visible "Concept" tag) — not client work.
// To add real work: set `image`, `imageAlt`, a real `title`/`description`, and `placeholder: false`.
// `category` must be one of `workCategories`.
export const projects: Project[] = [
  // Logo & Branding
  { id: "b1", title: "Sahrou — Architecture studio", category: "Logo & Branding", description: "Concept identity for an invented architecture studio: a sun rising over a dune line, set in navy, coral and sand, carried across business cards, letterhead, envelope and notebook.", image: "/images/work/branding-sahrou.jpg", imageAlt: "Stationery set for the concept brand Sahrou: navy business cards, letterhead, envelope and notebook with a coral sun logo", cover: "orbit", placeholder: true },
  { id: "b2", title: "Noura — Café", category: "Logo & Branding", description: "Concept identity for an invented neighbourhood café: an eight-point star mark in warm yellow and navy, applied to the round sign, awning and window graphics.", image: "/images/work/branding-noura.jpg", imageAlt: "Storefront of the concept café Noura with a round illuminated star sign and navy awning", cover: "logos", placeholder: true },
  { id: "b3", title: "Mawja — Lifestyle brand", category: "Logo & Branding", description: "Concept identity for an invented surf and lifestyle brand: a three-wave mark designed to work on merchandise, from tote bags to caps, mugs and stickers.", image: "/images/work/branding-mawja.jpg", imageAlt: "Merchandise for the concept brand Mawja: tote bag, turquoise cap, mug and stickers with a wave logo", cover: "arc", placeholder: true },
  // Packaging
  { id: "k1", title: "Pastora — Pasta range", category: "Packaging", description: "Concept packaging for an invented pasta brand: one pouch system with turquoise and coral shapes, a window on the product and a clear name per shape.", image: "/images/work/packaging-pastora.jpg", imageAlt: "Four pasta pouches for the concept brand Pastora: penne, fusilli, spaghetti and farfalle", cover: "pouch", placeholder: true },
  { id: "k2", title: "Kahwati — Specialty coffee", category: "Packaging", description: "Concept packaging for an invented specialty coffee: stand-up pouches in navy, coral and turquoise, with a coffee-bean mark and a label per roast.", image: "/images/work/packaging-kahwati.jpg", imageAlt: "Three coffee pouches for the concept brand Kahwati in navy, coral and turquoise", cover: "stack", placeholder: true },
  { id: "k3", title: "Olivra — Tea collection", category: "Packaging", description: "Concept packaging for an invented tea brand: one box system, a colour and an olive-leaf pattern per flavour — Mint, Citrus and Berry.", image: "/images/work/packaging-olivra-tea.jpg", imageAlt: "Three tea boxes for the concept brand Olivra in turquoise, yellow and coral with fresh mint and lemon", cover: "tea", placeholder: true },
  // Print & Advertising
  { id: "p1", title: "Fenka — Street campaign", category: "Print & Advertising", description: "Concept advertising campaign for an invented sneaker brand: bold \u201cMove Free\u201d posters in coral and turquoise for outdoor display.", image: "/images/work/print-fenka-posters.jpg", imageAlt: "Two street posters for the concept sneaker brand Fenka reading Move Free", cover: "wave", placeholder: true },
  { id: "p2", title: "Olivra — Brochure & catalogue", category: "Print & Advertising", description: "Concept print collateral for an invented olive oil brand: tri-fold brochure, flyer and product catalogue sharing one editorial layout.", image: "/images/work/print-olivra-brochure.jpg", imageAlt: "Brochure, flyer and catalogue for the concept olive oil brand Olivra on a wooden desk", cover: "type", placeholder: true },
  { id: "p3", title: "Nexa Summit — Event booth", category: "Print & Advertising", description: "Concept event identity for an invented tech conference: roll-up banners and a branded counter built from one geometric system.", image: "/images/work/print-nexa-rollup.jpg", imageAlt: "Exhibition booth for the concept conference Nexa Summit with two roll-up banners and a branded counter", cover: "poster", placeholder: true },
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
