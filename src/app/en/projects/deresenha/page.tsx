import { metadados } from '@/content/metadados';
import { estudo } from '@/content/estudo';
import { EstudoDeResenha } from '@/features/estudo/EstudoDeResenha';

export const metadata = metadados({
  lang: 'en',
  page: 'deresenha',
  title: 'DeResenha, by Eduardo Janegitz',
  description: 'Party games for friends in the same room, each on their own phone.',
});

export default function Page() {
  return <EstudoDeResenha t={estudo.en} />;
}
