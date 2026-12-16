import { site } from '@/content/site';

/** Os três caminhos para falar com Eduardo: na parte de contato e no fim da página. */
export function Contatos({ email, className }: { email: string; className?: string }) {
  const links = [
    ['LinkedIn', site.linkedin],
    ['GitHub', site.github],
    [email, site.email],
  ] as const;
  return (
    <ul className={className}>
      {links.map(([label, href]) => (
        <li key={label}>
          <a href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
