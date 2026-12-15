import type { MetadataRoute } from 'next';
import { paths } from '@/content/metadados';
import { site } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(paths).flatMap(({ pt, en }) => {
    const languages = { 'pt-BR': site.url + pt, en: site.url + en };
    return [pt, en].map((path) => ({ url: site.url + path, alternates: { languages } }));
  });
}
