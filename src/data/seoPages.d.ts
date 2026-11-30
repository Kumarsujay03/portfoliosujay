export type PageSeo = {
  title: string;
  description: string;
  h1: string;
  priority: string;
  changefreq: string;
};

export const SITE_URL: string;
export const SITE_NAME: string;
export const DEFAULT_TITLE: string;
export const DEFAULT_DESCRIPTION: string;
export const OG_IMAGE: string;
export const PAGES: Record<string, PageSeo>;
export function fullTitleFor(path: string, title?: string): string;
export function absolute(path?: string): string;
