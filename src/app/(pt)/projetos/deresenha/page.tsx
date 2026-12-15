import { metadados } from '@/content/metadados';
import { estudo } from '@/content/estudo';
import { EstudoDeResenha } from '@/features/estudo/EstudoDeResenha';

export const metadata = metadados({
  lang: 'pt',
  page: 'deresenha',
  title: 'DeResenha, por Eduardo Janegitz',
  description: 'Jogos para a turma reunida, cada um com o seu celular.',
});

export default function Pagina() {
  return <EstudoDeResenha t={estudo.pt} />;
}
