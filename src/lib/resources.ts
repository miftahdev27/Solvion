import "server-only";
import { z } from "zod";
import { faqs, navigationItems, projectCategories, services, testimonials } from "@/db/schema";
import { Lz, LzReq } from "@/lib/admin-api";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type ResourceConfig = { table: any; schema: z.ZodType<Record<string, unknown>>; entity: string; hasSort: boolean };

const slug = z.string().min(1).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase letters, numbers and hyphens only");

export const RESOURCES: Record<string, ResourceConfig> = {
  services: {
    table: services,
    entity: "service",
    hasSort: true,
    schema: z.object({
      group: Lz,
      title: LzReq,
      description: Lz,
      details: Lz,
      features: z.array(z.object({ text: Lz })).max(40),
      image: z.string().max(600),
      icon: z.string().max(100),
      visible: z.boolean(),
    }),
  },
  faqs: {
    table: faqs,
    entity: "faq",
    hasSort: true,
    schema: z.object({ question: LzReq, answer: LzReq, visible: z.boolean() }),
  },
  categories: {
    table: projectCategories,
    entity: "category",
    hasSort: true,
    schema: z.object({ slug, name: LzReq }),
  },
  navigation: {
    table: navigationItems,
    entity: "navigation",
    hasSort: true,
    schema: z.object({
      location: z.enum(["header", "footer"]),
      label: LzReq,
      href: z.string().min(1).max(500),
      external: z.boolean(),
      visible: z.boolean(),
    }),
  },
  testimonials: {
    table: testimonials,
    entity: "testimonial",
    hasSort: true,
    schema: z.object({
      quote: LzReq,
      author: z.string().min(1).max(120),
      role: Lz,
      avatar: z.string().max(600),
      visible: z.boolean(),
    }),
  },
};
