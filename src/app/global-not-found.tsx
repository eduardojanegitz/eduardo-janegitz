import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Raiz } from '@/ui/Raiz';
import styles from './erro.module.css';

export const metadata: Metadata = { title: 'Página não encontrada, Page not found' };

/** Um endereço errado não diz o idioma da pessoa, então a página fala os dois. */
export default function NaoEncontrada() {
  return (
    <Raiz lang="pt-BR" skip="Ir para o conteúdo">
      <main id="conteudo" className={styles.erro}>
        <div>
          <h1>Essa peça não está aqui.</h1>
          <Link href="/">Voltar ao início</Link>
        </div>
        <div lang="en">
          <p>This piece isn’t here.</p>
          <Link href="/en">Go home</Link>
        </div>
        <Image
          src="/media/boneco-lado.webp"
          width={620}
          height={1121}
          alt=""
          priority
          unoptimized
        />
      </main>
    </Raiz>
  );
}
