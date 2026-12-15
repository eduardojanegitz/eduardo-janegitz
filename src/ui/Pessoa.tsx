import { site } from '@/content/site';

/** Conta aos buscadores de quem é o site. Não aparece na tela. */
export function Pessoa({ job }: { job: string }) {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    jobTitle: job,
    sameAs: [site.linkedin, site.github],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
    />
  );
}
