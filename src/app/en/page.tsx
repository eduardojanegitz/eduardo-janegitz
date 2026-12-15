import { metadados } from '@/content/metadados';
import { en } from '@/content/en';
import { Pessoa } from '@/ui/Pessoa';
import { Encontro } from '@/features/cursor/Encontro';

export const metadata = metadados({
  lang: 'en',
  page: 'home',
  title: 'Eduardo Janegitz, full-stack developer',
  description:
    'Full-stack developer in Sorocaba, Brazil. See my projects, my story and what I do beyond code.',
});

export default function Home() {
  return (
    <main id="conteudo">
      <Pessoa job="Full-stack developer" />
      <Encontro t={en} />
    </main>
  );
}
