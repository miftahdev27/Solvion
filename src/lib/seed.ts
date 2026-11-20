import "server-only";
import { db } from "@/db";
import {
  faqs,
  navigationItems,
  pageSections,
  pages,
  projectCategories,
  services,
  type StoredSection,
} from "@/db/schema";
import { l, type L } from "@/lib/i18n";
import { newSectionData } from "@/lib/sections";
import { sql } from "drizzle-orm";

const feat = (bn: string, en: string) => ({ text: l(bn, en) });
const sec = (id: string, type: string, variant: string, data: Record<string, unknown>): StoredSection => ({
  id,
  type,
  variant,
  visible: true,
  data: { ...newSectionData(type), ...data },
});

const emptyL = l("", "");

function homeSections(): StoredSection[] {
  return [
    sec("home-hero", "hero", "default", {
      badge: l("নতুন প্রজেক্টের জন্য উন্মুক্ত", "Available for New Projects"),
      headline: l("আমরা তৈরি করি ডিজিটাল অভিজ্ঞতা, যা ব্যবসাকে এগিয়ে নেয়।", "We build digital experiences that move businesses forward."),
      sub: l(
        "আমরা এমন ডিজিটাল সলিউশন ডিজাইন ও ডেভেলপ করি, যা ব্যবসাকে আরও স্মার্টভাবে কাজ করতে, দ্রুত বাড়তে এবং অর্থবহ অভিজ্ঞতা তৈরি করতে সাহায্য করে।",
        "We design and develop digital solutions that help businesses work smarter, grow faster, and create meaningful experiences.",
      ),
      primaryCta: { label: l("প্রজেক্ট শুরু করুন", "Start a Project"), href: "/contact" },
      secondaryCta: { label: l("আমাদের কাজ দেখুন", "Explore Our Work"), href: "/work" },
      slots: [
        { image: "/demo/sample-site.jpg", projectSlug: "", label: l("নমুনা প্রিভিউ", "sample-preview") },
        { image: "", projectSlug: "", label: emptyL },
        { image: "", projectSlug: "", label: emptyL },
        { image: "", projectSlug: "", label: emptyL },
      ],
    }),
    sec("home-featured", "featuredWork", "editorial", {
      eyebrow: l("নির্বাচিত কাজ", "Selected Work"),
      title: l("ডিজিটাল অভিজ্ঞতা, যা আমরা তৈরি করেছি।", "Digital experiences we've crafted."),
      intro: l("আমাদের কয়েকটি বাছাই করা প্রজেক্ট — প্রতিটির পেছনে ছিল সুনির্দিষ্ট উদ্দেশ্য।", "A few selected projects — each one built with a clear purpose."),
      ctaLabel: l("সব কাজ দেখুন", "Explore All Work"),
      ctaHref: "/work",
    }),
    sec("home-services", "servicesOverview", "editorial", {
      eyebrow: l("সার্ভিস", "Services"),
      title: l("একটি ডিজিটাল উপস্থিতির জন্য যা যা দরকার।", "Everything a digital presence needs."),
      intro: l("ডিজাইন থেকে ডেভেলপমেন্ট, অটোমেশন থেকে চলমান সাপোর্ট — এক জায়গায়।", "From design and development to automation and ongoing support — in one place."),
      ctaLabel: l("সব সার্ভিস দেখুন", "View All Services"),
      ctaHref: "/services",
    }),
    sec("home-about", "aboutPreview", "default", {
      eyebrow: l("সলভিয়ন সম্পর্কে", "About Solvion"),
      title: l("প্রযুক্তি যখন ব্যবসার লক্ষ্যের সাথে মেলে।", "Technology, aligned with business goals."),
      body: l(
        "সলভিয়ন একটি ডিজিটাল সলিউশন এজেন্সি। আমরা ব্যবসার বাস্তব সমস্যা বুঝে ওয়েবসাইট, ই-কমার্স, অটোমেশন ও কাস্টম অ্যাপ্লিকেশন তৈরি করি — যাতে প্রযুক্তি কাজ সহজ করে, জটিল না করে।",
        "Solvion is a digital solutions agency. We start with the real problems a business faces, then design and build websites, e-commerce, automation and custom applications that make work simpler — not more complicated.",
      ),
      points: [
        { title: l("সমস্যা-কেন্দ্রিক", "Problem-first"), text: l("আগে সমস্যা বুঝি, তারপর প্রযুক্তি বেছে নিই।", "We understand the problem before choosing the technology.") },
        { title: l("মানের প্রতি দায়বদ্ধতা", "Committed to quality"), text: l("পরিষ্কার কোড, ভালো ডিজাইন এবং পরীক্ষিত ডেলিভারি।", "Clean code, considered design and tested delivery.") },
        { title: l("ব্যবসায়িক দৃষ্টিভঙ্গি", "Business-minded"), text: l("প্রতিটি সিদ্ধান্ত আপনার লক্ষ্যের সাথে যুক্ত।", "Every decision is tied to your goals.") },
      ],
      ctaLabel: l("সলভিয়ন সম্পর্কে আরও", "More About Solvion"),
      ctaHref: "/about",
    }),
    sec("home-why", "capabilities", "grid", {
      eyebrow: l("কেন সলভিয়ন", "Why Solvion"),
      title: l("যে কারণে ব্যবসা আমাদের সাথে কাজ করে।", "Why businesses choose to work with us."),
      intro: l("আমরা বড় প্রতিশ্রুতি দিই না — স্পষ্ট প্রক্রিয়া ও নির্ভরযোগ্য ফলাফলে বিশ্বাস করি।", "We don't make grand promises — we believe in a clear approach and dependable results."),
      items: [
        { title: l("উদ্দেশ্যভিত্তিক ডিজাইন", "Purpose-driven design"), text: l("সৌন্দর্য আছে, কিন্তু প্রতিটি উপাদানের একটি কারণও আছে।", "Beautiful, yet every element has a reason to be there.") },
        { title: l("কাস্টম-বিল্ট সলিউশন", "Custom-built solutions"), text: l("আপনার প্রক্রিয়ার সাথে মানিয়ে তৈরি — টেমপ্লেটে জোর করে বসানো নয়।", "Shaped around your workflow — not forced into a template.") },
        { title: l("ব্যবসায়িক চিন্তা", "Business-oriented thinking"), text: l("আমরা শুধু ফিচার নয়, ব্যবসায়িক ফলাফল নিয়ে ভাবি।", "We think about business outcomes, not just features.") },
        { title: l("আধুনিক প্রযুক্তি", "Modern technology"), text: l("দ্রুত, নিরাপদ ও স্কেলযোগ্য আধুনিক স্ট্যাক।", "A modern stack that is fast, secure and scalable.") },
        { title: l("রক্ষণাবেক্ষণযোগ্য সিস্টেম", "Maintainable systems"), text: l("পরে বদলানো ও বাড়ানো সহজ হয় — এমনভাবে গড়া।", "Built so they remain easy to change and extend later.") },
        { title: l("দীর্ঘমেয়াদি সাপোর্ট", "Long-term support"), text: l("লঞ্চের পরেও আমরা পাশে থাকি।", "We stay available well after launch.") },
      ],
    }),
    sec("home-cta", "cta", "dark", {
      title: l("কোনো আইডিয়া আছে? চলুন অর্থবহ কিছু তৈরি করি।", "Have an idea? Let's build something meaningful."),
      text: l("আপনার পরবর্তী ডিজিটাল প্রজেক্ট নিয়ে আমাদের সাথে আলোচনা করুন। কোনো বাধ্যবাধকতা নেই।", "Talk to us about your next digital project. No obligation, just a conversation."),
      primary: { label: l("প্রজেক্ট শুরু করুন", "Start a Project"), href: "/contact" },
      secondary: { label: l("হোয়াটসঅ্যাপে লিখুন", "WhatsApp Us"), href: "whatsapp" },
    }),
  ];
}

const closing = (id: string) =>
  sec(id, "cta", "dark", {
    title: l("আলোচনা শুরু করতে প্রস্তুত?", "Ready to start the conversation?"),
    text: l("আপনার প্রজেক্ট সম্পর্কে জানান — আমরা সৎ ও স্পষ্ট পরামর্শ দেব।", "Tell us about your project — we'll give you honest, clear advice."),
    primary: { label: l("প্রজেক্ট শুরু করুন", "Start a Project"), href: "/contact" },
    secondary: { label: l("হোয়াটসঅ্যাপে লিখুন", "WhatsApp Us"), href: "whatsapp" },
  });

function aboutSections(): StoredSection[] {
  return [
    sec("about-hero", "pageHero", "left", {
      eyebrow: l("সম্পর্কে", "About"),
      title: l("আমরা সলভিয়ন — ডিজিটাল সলিউশন তৈরির একটি দল।", "We are Solvion — a team that builds digital solutions."),
      intro: l("আমরা বিশ্বাস করি ভালো প্রযুক্তি হবে সহজ, নির্ভরযোগ্য এবং ব্যবসার প্রয়োজনের সাথে সামঞ্জস্যপূর্ণ।", "We believe good technology should be simple, dependable and aligned with what a business actually needs."),
    }),
    sec("about-vision", "textImage", "text-only", {
      eyebrow: l("আমাদের ভিশন", "Our Vision"),
      title: l("প্রযুক্তি হোক ব্যবসার সহায়ক শক্তি।", "Technology as a quiet strength for every business."),
      body: l("আমাদের লক্ষ্য হলো ছোট-বড় প্রতিষ্ঠানকে এমন ডিজিটাল টুল দেওয়া, যা সত্যিই কাজে লাগে এবং সময়ের সাথে বাড়তে পারে।", "Our aim is to give organisations of every size digital tools that genuinely help — and that can grow with them over time."),
    }),
    sec("about-what", "textImage", "text-only", {
      eyebrow: l("আমরা যা করি", "What We Do"),
      title: l("ডিজাইন, ডেভেলপমেন্ট এবং অটোমেশন।", "Design, development and automation."),
      body: l("ওয়েবসাইট ও ই-কমার্স থেকে শুরু করে কাস্টম ওয়েব অ্যাপ্লিকেশন, শিক্ষা ব্যবস্থাপনা সিস্টেম, ব্যবসায়িক অটোমেশন এবং ডিজিটাল মার্কেটিং — আমরা পুরো যাত্রায় সহায়তা করি।", "From websites and e-commerce to custom web applications, education management systems, business automation and digital marketing — we support the whole journey."),
      ctaLabel: l("সার্ভিস দেখুন", "See Services"),
      ctaHref: "/services",
    }),
    sec("about-cap", "capabilities", "list", {
      eyebrow: l("আমাদের সক্ষমতা", "Our Capabilities"),
      title: l("যে বিষয়গুলোতে আমরা দক্ষ।", "What we are able to deliver."),
      intro: emptyL,
      items: [
        { title: l("ইউআই/ইউএক্স ডিজাইন", "UI / UX design"), text: l("পরিষ্কার, ব্যবহারবান্ধব ইন্টারফেস।", "Clear, usable interfaces.") },
        { title: l("ফুল-স্ট্যাক ডেভেলপমেন্ট", "Full-stack development"), text: l("ফ্রন্টএন্ড, ব্যাকএন্ড ও ডেটাবেস।", "Frontend, backend and databases.") },
        { title: l("অটোমেশন ও ইন্টিগ্রেশন", "Automation & integrations"), text: l("পুনরাবৃত্তিমূলক কাজ কমানো।", "Reducing repetitive work.") },
      ],
    }),
    sec("about-philosophy", "textImage", "text-only", {
      eyebrow: l("আমাদের কাজের দর্শন", "Our Working Philosophy"),
      title: l("সহজ রাখি। ভালোভাবে বানাই। পাশে থাকি।", "Keep it simple. Build it well. Stay close."),
      body: l("আমরা স্বচ্ছভাবে যোগাযোগ করি, নিয়মিত অগ্রগতি জানাই এবং এমন কিছু তৈরি করি যা আপনি নিজেও বুঝতে ও পরিচালনা করতে পারেন।", "We communicate openly, share progress regularly, and build things you can understand and manage yourself."),
    }),
    sec("about-why", "capabilities", "grid", {
      eyebrow: l("কেন আমাদের সাথে", "Why Businesses Work With Us"),
      title: l("স্পষ্টতা, মান এবং ধারাবাহিকতা।", "Clarity, quality and continuity."),
      intro: emptyL,
      items: [
        { title: l("স্বচ্ছ প্রক্রিয়া", "Transparent process"), text: l("কী হচ্ছে, কেন হচ্ছে — সবসময় জানবেন।", "You always know what is happening and why.") },
        { title: l("মানসম্মত কাজ", "Quality work"), text: l("ডিজাইন ও কোড দুটোতেই যত্ন।", "Care in both design and code.") },
        { title: l("চলমান সহায়তা", "Ongoing support"), text: l("লঞ্চের পরেও পাশে।", "Beside you after launch.") },
      ],
    }),
    closing("about-cta"),
  ];
}

function servicesSections(): StoredSection[] {
  return [
    sec("services-hero", "pageHero", "left", {
      eyebrow: l("সার্ভিস", "Services"),
      title: l("ডিজাইন, ডেভেলপমেন্ট ও ডিজিটাল গ্রোথ — এক ছাদের নিচে।", "Design, development and digital growth — under one roof."),
      intro: l("আপনার প্রয়োজন অনুযায়ী আমরা আলাদা সার্ভিস বা পূর্ণাঙ্গ সমাধান দিই।", "Choose individual services or a complete solution, shaped around your needs."),
    }),
    sec("services-list", "servicesList", "default", { eyebrow: l("আমরা কী করি", "What we do"), title: l("আমাদের সার্ভিসসমূহ", "Our services") }),
    sec("services-faq", "faq", "default", {
      eyebrow: l("এফএকিউ", "FAQ"),
      title: l("সচরাচর জিজ্ঞাসা", "Frequently asked questions"),
      intro: l("আরও প্রশ্ন থাকলে সরাসরি যোগাযোগ করুন।", "Still unsure? Reach out directly and we'll help."),
    }),
    closing("services-cta"),
  ];
}

function workSections(): StoredSection[] {
  return [
    sec("work-hero", "pageHero", "left", {
      eyebrow: l("কাজ", "Work"),
      title: l("নির্বাচিত কাজ", "Selected Work"),
      intro: l("আমাদের তৈরি ডিজিটাল অভিজ্ঞতা ও সলিউশনগুলো দেখুন।", "Explore the digital experiences and solutions we've created."),
    }),
    sec("work-grid", "projectGrid", "default", {
      allLabel: l("সব", "All"),
      emptyText: l("প্রজেক্টগুলো শীঘ্রই এখানে যুক্ত হবে।", "Projects will appear here soon."),
    }),
    closing("work-cta"),
  ];
}

function contactSections(): StoredSection[] {
  return [
    sec("contact-hero", "pageHero", "left", {
      eyebrow: l("যোগাযোগ", "Contact"),
      title: l("আসুন কথা বলি।", "Let's talk."),
      intro: l("কোনো ফর্ম নয় — আপনার পছন্দের মাধ্যমে সরাসরি আমাদের সাথে কথা বলুন।", "No forms. Reach us directly through whichever channel suits you."),
    }),
    sec("contact-info", "contactInfo", "default", {
      eyebrow: l("সরাসরি যোগাযোগ", "Direct channels"),
      title: l("আমাদের খুঁজে পাওয়ার উপায়", "Ways to reach us"),
      intro: emptyL,
      inquiryTitle: l("সরাসরি প্রজেক্ট ইনকোয়ারি", "Direct project inquiry"),
      inquiryText: l("আপনার প্রজেক্টের সংক্ষিপ্ত বিবরণ পাঠান — আমরা দ্রুত উত্তর দেব।", "Send a short description of your project and we'll reply promptly."),
      inquiryLabel: l("ইনকোয়ারি পাঠান", "Send an inquiry"),
    }),
  ];
}

const svc = (
  gb: string, ge: string, tb: string, te: string, db_: string, de: string, detb: string, dete: string, feats: [string, string][],
) => ({
  group: l(gb, ge),
  title: l(tb, te),
  description: l(db_, de),
  details: l(detb, dete),
  features: feats.map(([b, e]) => feat(b, e)),
});

const G1: [string, string] = ["ডিজাইন ও ডেভেলপমেন্ট", "Design & Build"];
const G2: [string, string] = ["অটোমেশন ও গ্রোথ", "Automate & Grow"];
const G3: [string, string] = ["সাপোর্ট", "Support"];

const SERVICES = [
  svc(...G1, "ওয়েবসাইট ডিজাইন ও ডেভেলপমেন্ট", "Website Design & Development", "দ্রুত, রেসপন্সিভ ও SEO-বান্ধব ওয়েবসাইট।", "Fast, responsive and SEO-friendly websites.", "আপনার ব্র্যান্ডের গল্প বলার জন্য কাস্টম ডিজাইন করা ওয়েবসাইট, যা সব ডিভাইসে নিখুঁতভাবে কাজ করে।", "Custom-designed websites that tell your brand's story and work flawlessly on every device.", [["কাস্টম ইউআই ডিজাইন", "Custom UI design"], ["রেসপন্সিভ ডেভেলপমেন্ট", "Responsive development"], ["পারফরম্যান্স ও SEO অপ্টিমাইজেশন", "Performance & SEO optimisation"]]),
  svc(...G1, "ই-কমার্স সলিউশন", "E-commerce Solutions", "অনলাইনে বিক্রির জন্য নির্ভরযোগ্য স্টোর।", "Dependable online stores built to sell.", "পণ্য ব্যবস্থাপনা, পেমেন্ট ও অর্ডার প্রসেসিং সহ পূর্ণাঙ্গ অনলাইন স্টোর।", "Complete online stores with product management, payments and order processing.", [["পণ্য ও ইনভেন্টরি ব্যবস্থাপনা", "Product & inventory management"], ["পেমেন্ট গেটওয়ে ইন্টিগ্রেশন", "Payment gateway integration"], ["অর্ডার ট্র্যাকিং", "Order tracking"]]),
  svc(...G1, "কাস্টম ওয়েব অ্যাপ্লিকেশন", "Custom Web Applications", "আপনার প্রক্রিয়ার জন্য তৈরি ওয়েব সফটওয়্যার।", "Web software built around your processes.", "ড্যাশবোর্ড, পোর্টাল ও অভ্যন্তরীণ টুল — আপনার ব্যবসার নির্দিষ্ট প্রয়োজন অনুযায়ী।", "Dashboards, portals and internal tools — made for the specific needs of your business.", [["ইউজার ও রোল ব্যবস্থাপনা", "User & role management"], ["ড্যাশবোর্ড ও রিপোর্টিং", "Dashboards & reporting"], ["এপিআই ইন্টিগ্রেশন", "API integrations"]]),
  svc(...G1, "শিক্ষা ব্যবস্থাপনা সিস্টেম", "Education Management Systems", "স্কুল ও কোচিং সেন্টারের জন্য ডিজিটাল ব্যবস্থাপনা।", "Digital management for schools and learning centres.", "ভর্তি, উপস্থিতি, ফলাফল ও ফি ব্যবস্থাপনা এক প্ল্যাটফর্মে।", "Admissions, attendance, results and fee management on one platform.", [["শিক্ষার্থী ও শিক্ষক ব্যবস্থাপনা", "Student & teacher management"], ["উপস্থিতি ও ফলাফল", "Attendance & results"], ["ফি ও বিজ্ঞপ্তি", "Fees & notices"]]),
  svc(...G2, "ব্যবসায়িক অটোমেশন", "Business Automation", "পুনরাবৃত্তিমূলক কাজ স্বয়ংক্রিয় করুন।", "Automate repetitive work.", "ম্যানুয়াল প্রক্রিয়াগুলো স্বয়ংক্রিয় ওয়ার্কফ্লোতে রূপান্তর, যাতে আপনার দল গুরুত্বপূর্ণ কাজে মনোযোগ দিতে পারে।", "Turn manual processes into automated workflows so your team can focus on work that matters.", [["ওয়ার্কফ্লো অটোমেশন", "Workflow automation"], ["সিস্টেম ইন্টিগ্রেশন", "System integration"], ["স্বয়ংক্রিয় রিপোর্ট ও নোটিফিকেশন", "Automated reports & notifications"]]),
  svc(...G2, "ডিজিটাল মার্কেটিং ও বিজ্ঞাপন", "Digital Marketing & Advertising", "সঠিক দর্শকের কাছে পৌঁছান।", "Reach the right audience.", "SEO, সোশ্যাল মিডিয়া ও পেইড বিজ্ঞাপনের মাধ্যমে পরিমাপযোগ্য প্রবৃদ্ধি।", "Measurable growth through SEO, social media and paid advertising.", [["SEO ও কনটেন্ট", "SEO & content"], ["সোশ্যাল মিডিয়া বিজ্ঞাপন", "Social media advertising"], ["অ্যানালিটিক্স ও রিপোর্টিং", "Analytics & reporting"]]),
  svc(...G3, "ওয়েবসাইট রক্ষণাবেক্ষণ ও সাপোর্ট", "Website Maintenance & Support", "লঞ্চের পরেও নিরাপদ ও আপ-টু-ডেট।", "Secure and up to date after launch.", "নিয়মিত আপডেট, নিরাপত্তা পর্যবেক্ষণ, ব্যাকআপ এবং দ্রুত সহায়তা।", "Regular updates, security monitoring, backups and responsive help.", [["আপডেট ও ব্যাকআপ", "Updates & backups"], ["নিরাপত্তা পর্যবেক্ষণ", "Security monitoring"], ["কনটেন্ট পরিবর্তনে সহায়তা", "Help with content changes"]]),
];

const FAQS: [string, string, string, string][] = [
  ["একটি প্রজেক্ট শুরু করতে কী প্রয়োজন?", "What do I need to start a project?", "শুধু আপনার লক্ষ্য ও আইডিয়া জানালেই হবে। আমরা আলোচনার মাধ্যমে পরিধি ও পরিকল্পনা নির্ধারণ করব।", "Just your goals and ideas. We'll define the scope and plan together through a conversation."],
  ["একটি ওয়েবসাইট তৈরি করতে কত সময় লাগে?", "How long does a website take?", "প্রজেক্টের জটিলতার উপর নির্ভর করে। শুরুতেই আমরা একটি বাস্তবসম্মত সময়সূচি জানিয়ে দেব।", "It depends on the complexity. We'll share a realistic timeline at the start."],
  ["লঞ্চের পরে কি সাপোর্ট পাওয়া যাবে?", "Do you offer support after launch?", "হ্যাঁ, আমরা রক্ষণাবেক্ষণ ও সাপোর্ট সার্ভিস দিই।", "Yes — we offer maintenance and support services."],
  ["আমি কি নিজে কনটেন্ট পরিবর্তন করতে পারব?", "Can I edit the content myself?", "অবশ্যই। প্রয়োজন অনুযায়ী আমরা সহজ কনটেন্ট ম্যানেজমেন্ট ব্যবস্থা তৈরি করে দিই।", "Absolutely. Where needed we build an easy content management setup for you."],
  ["আপনারা কি বাংলা ও ইংরেজি দুই ভাষায় কাজ করেন?", "Do you build bilingual websites?", "হ্যাঁ, বাংলা ও ইংরেজি উভয় ভাষার সাপোর্ট সহ ওয়েবসাইট তৈরি করি।", "Yes, we build websites with full Bengali and English support."],
];

const CATEGORIES: [string, string, string][] = [
  ["business-websites", "বিজনেস ওয়েবসাইট", "Business Websites"],
  ["e-commerce", "ই-কমার্স", "E-commerce"],
  ["web-applications", "ওয়েব অ্যাপ্লিকেশন", "Web Applications"],
  ["education", "শিক্ষা", "Education"],
  ["automation", "অটোমেশন", "Automation"],
];

let seeding: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  seeding ??= run().catch((e) => {
    seeding = null;
    throw e;
  });
  return seeding;
}

async function run() {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(pages);
  if (n > 0) return;

  const defs: { slug: string; title: L; seoT: L; seoD: L; sections: StoredSection[] }[] = [
    { slug: "home", title: l("হোম", "Home"), seoT: l("ডিজিটাল সলিউশন এজেন্সি", "Digital Solutions Agency"), seoD: l("ওয়েবসাইট, ই-কমার্স, অটোমেশন ও কাস্টম অ্যাপ্লিকেশন — সলভিয়ন।", "Websites, e-commerce, automation and custom applications — Solvion."), sections: homeSections() },
    { slug: "work", title: l("কাজ", "Work"), seoT: l("নির্বাচিত কাজ", "Selected Work"), seoD: l("সলভিয়নের তৈরি ডিজিটাল অভিজ্ঞতা ও সলিউশন।", "Digital experiences and solutions created by Solvion."), sections: workSections() },
    { slug: "about", title: l("সম্পর্কে", "About"), seoT: l("সলভিয়ন সম্পর্কে", "About Solvion"), seoD: l("সলভিয়ন — ব্যবসার জন্য ডিজিটাল সলিউশন তৈরির একটি দল।", "Solvion — a team building digital solutions for business."), sections: aboutSections() },
    { slug: "services", title: l("সার্ভিস", "Services"), seoT: l("সার্ভিস", "Services"), seoD: l("ওয়েবসাইট, ই-কমার্স, অটোমেশন, কাস্টম অ্যাপ ও ডিজিটাল মার্কেটিং সার্ভিস।", "Website, e-commerce, automation, custom app and digital marketing services."), sections: servicesSections() },
    { slug: "contact", title: l("যোগাযোগ", "Contact"), seoT: l("যোগাযোগ", "Contact"), seoD: l("সলভিয়নের সাথে সরাসরি যোগাযোগ করুন।", "Get in touch with Solvion directly."), sections: contactSections() },
  ];

  for (const d of defs) {
    const [page] = await db
      .insert(pages)
      .values({ slug: d.slug, title: d.title, status: "published", seoTitle: d.seoT, seoDescription: d.seoD })
      .onConflictDoNothing()
      .returning();
    if (!page) continue;
    await db.insert(pageSections).values(
      d.sections.map((s, i) => ({ pageId: page.id, uid: s.id, type: s.type, variant: s.variant, visible: s.visible, data: s.data, sort: i })),
    );
  }

  await db.insert(projectCategories).values(CATEGORIES.map(([slug, bn, en], i) => ({ slug, name: l(bn, en), sort: i }))).onConflictDoNothing();
  await db.insert(services).values(SERVICES.map((s, i) => ({ ...s, sort: i })));
  await db.insert(faqs).values(FAQS.map(([qb, qe, ab, ae], i) => ({ question: l(qb, qe), answer: l(ab, ae), sort: i })));
  await db.insert(navigationItems).values([
    { location: "header", label: l("হোম", "Home"), href: "/", sort: 0 },
    { location: "header", label: l("কাজ", "Work"), href: "/work", sort: 1 },
    { location: "header", label: l("সম্পর্কে", "About"), href: "/about", sort: 2 },
    { location: "header", label: l("যোগাযোগ", "Contact"), href: "/contact", sort: 3 },
    { location: "footer", label: l("কাজ", "Work"), href: "/work", sort: 0 },
    { location: "footer", label: l("সার্ভিস", "Services"), href: "/services", sort: 1 },
    { location: "footer", label: l("সম্পর্কে", "About"), href: "/about", sort: 2 },
    { location: "footer", label: l("যোগাযোগ", "Contact"), href: "/contact", sort: 3 },
  ]);
}
