import { metadados } from '@/content/metadados';
import { pt } from '@/content/pt';
import { Pessoa } from '@/ui/Pessoa';
import { Encontro } from '@/features/cursor/Encontro';

export const metadata = metadados({
  lang: 'pt',
  page: 'home',
  title: 'Eduardo Janegitz, desenvolvedor full stack',
  description:
    'Desenvolvedor full stack em Sorocaba, SP. Conheça meus projetos, minha história e o que eu faço fora do código.',
});

export default function Inicio() {
  return (
    <main id="conteudo">
      <Pessoa job="Desenvolvedor full stack" />
      <Encontro t={pt} />
    </main>
  );
}
