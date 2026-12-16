# Arquitetura

Status: aprovada em 2026-12-11 e revista depois da mudança de rumo. **O que vale hoje está em "Site atual"**; o resto é o histórico do conceito das cordas.

## Site atual (Fase 5, desde 2026-12-14)

| Rota | O que é |
|---|---|
| `/` | Abertura com o boneco e a janela com Sobre, Projetos e Contato |
| `/projetos/deresenha` | Estudo do DeResenha |

`/cursor`, `/personagem` e `/nova` levam para `/`. Os protótipos do violão e das fotos foram apagados na limpeza de 15/12/2026.

- **Pastas:** `src/features/cursor` (abertura e janela), `src/scene/boneco` (cena 3D), `src/motion` (rolagem e cortina), `src/content` (textos e projetos).
- **Stack em uso:** Next.js, React, TypeScript, Three.js, Lenis. O GSAP saiu em 14/12/2026: só movia a cortina, que agora usa a animação do próprio navegador. React Three Fiber e @gsap/react saíram junto com o violão.
- **Textos técnicos do estudo:** conferidos no repositório público do DeResenha. A quantidade de jogos aparece só na tela fotografada; `scripts/telas-projetos.mjs` refaz as imagens.

Medido em 2026-12-14, produção local, Edge (`npm run medir`):

| Item | Computador | Celular emulado, 4G lento e processador 4x mais lento |
|---|---|---|
| JavaScript inicial comprimido | 180 KB | 180 KB |
| Cena 3D, depois | 150 KB | 150 KB |
| LCP | 0,4 s | 0,7 s |
| CLS | 0 | 0,005 |
| Quadros por segundo na rolagem | 60 | 60 |
| Cena 3D pronta | 1,2 s | 8,1 s, com a imagem de reserva até lá |

## Mapa do site

| Corda | Na home | Página própria |
|---|---|---|
| 1 Sobre | Manifesto curto | Não |
| 2 Trajetória | Linha do tempo nas cordas | Não. Currículo em PDF para baixar |
| 3 Projetos | Interior do violão, três projetos | `/projetos` e `/projetos/[slug]` |
| 4 Roda | Vídeo, amigos e jogos | `/roda` |
| 5 Estante | Livros e histórias | Não |
| 6 Contato | Última corda | Não |

Só tem página própria o que tem profundidade. Inglês espelha tudo em `/en`.

## Stack

Versões estáveis consultadas no npm em 2026-12-11.

| Biblioteca | Versão | Licença | Uso |
|---|---|---|---|
| Next.js | 16.5.1 | MIT | App Router, páginas estáticas |
| React | 19.3.1 | MIT | Fixar abaixo de 19.4: limite atual do React Three Fiber |
| TypeScript | 6.0.3 | Apache 2.0 | `strict`. A versão 7 ainda não é aceita pelo ESLint do Next |
| GSAP e @gsap/react | 3.15.1 e 2.1.2 | Standard "no charge" | ScrollTrigger, SplitText, Flip |
| Lenis | 1.3.30 | MIT | Rolagem suave, só com mouse ou trackpad |
| Three.js | 0.187.0 | MIT | Interior do violão |
| React Three Fiber | 9.8.2 | MIT | Cena 3D declarativa |
| Playwright | 1.66.0 | Apache 2.0 | Testes em Chromium, WebKit e Firefox |

A licença do GSAP permite uso pessoal e comercial sem custo, incluindo SplitText. Ela proíbe criar construtores visuais de animação que concorram com o Webflow.

### Fora da stack, de propósito

- **Drei:** entra só se a cena 3D precisar de algo específico.
- **Framer Motion:** resolveria o mesmo problema que o GSAP.
- **Tailwind:** ver abaixo.
- **Biblioteca de i18n, CMS e backend:** dois idiomas e poucos textos cabem em arquivos tipados.
- **Pós-processamento:** custo alto no celular para pouco ganho neste conceito.

## Estilo: CSS Modules com custom properties

Recomendado em vez de Tailwind. O layout é autoral, com composições que quase não se repetem, e os tokens de cor e movimento precisam ser lidos tanto pelo CSS quanto pelo GSAP e pelo canvas. O Tailwind brilha em interfaces com muitos componentes repetidos, que não é o caso.

## Idiomas

Dois layouts raiz: português em `/` e inglês em `/en`. Cada um sai com o `lang` correto e sem middleware. Trocar de idioma recarrega a página, o que é aceitável para uma ação rara.

## Estrutura de pastas

```
src/
  app/(pt)/  app/en/      rotas finas, sem lógica
  content/                textos e projetos tipados, pt e en
  features/               hero, trajetoria, projetos, roda, estante, contato
  strings/                física das cordas, desenho em canvas, som
  portrait/               lâminas do retrato
  scene/                  cena 3D, shaders, câmera
  motion/                 tokens, timelines, transição de rota, Lenis
  ui/                     botão, link, menu, cabeçalho
  lib/                    capacidade gráfica, preferências, utilitários
  styles/                 tokens e reset
```

A física das cordas e a regra das lâminas são funções puras, testáveis sem tela.

## Decisões técnicas

- **Cordas em canvas 2D, não WebGL.** O protótipo já mostra que basta. O WebGL fica só para o interior do violão.
- **Um relógio só.** O ticker do GSAP move Lenis, cordas e cena 3D.
- **As cordas vivem no layout** e não são desmontadas ao trocar de rota. Cenas e timelines são, com `useGSAP` e descarte explícito de geometria, material e textura.
- **Links de verdade.** Toda corda de navegação é um `<a>` em HTML. O canvas é só a aparência.
- **Conteúdo sem WebGL.** Os três projetos existem em HTML; a cena 3D é uma camada por cima.

## Orçamento de performance

| Item | Limite |
|---|---|
| JavaScript inicial comprimido | 180 KB, sem Three.js |
| Cena 3D, carregada perto da seção | 250 KB de código e 1 MB de modelo e texturas |
| Retrato do hero, duas imagens | 120 KB no total |
| LCP, INP, CLS | 2,5 s, 200 ms, 0,1 |

São metas. Os números reais serão medidos na Fase 4, em aparelho de verdade.

### Níveis de capacidade

1. **Completo:** cordas, lâminas e cena 3D.
2. **Leve:** cordas e lâminas em menor número, imagem pronta no lugar do 3D.
3. **Calmo** (`prefers-reduced-motion`): cordas paradas, retrato troca sem girar, sem rolagem suave.

## SEO e acessibilidade

Metadados por página, Open Graph, `hreflang`, canonical, sitemap, robots, dados estruturados de `Person`. Foco visível, navegação por teclado, atalho para o conteúdo, som sempre desligado no início.

## Riscos

1. Qualidade do modelo 3D do violão. Será validado num protótipo antes de qualquer página.
2. Memória no Safari do iOS com canvas e WebGL juntos.
3. Vídeo atual com legendas gravadas na imagem.

## O que os protótipos mudaram

- **TypeScript 6.0 no lugar do 7.0**, e ESLint 9, que o registro do npm já marca como sem suporte. Atualizar quando `eslint-config-next` aceitar versões novas.
- **O violão é gerado por código.** Forma, veio da madeira e painéis não baixam modelo nem textura. O orçamento de 1 MB deixou de ser necessário.
- **A cena só renderiza quando a rolagem pede.** As sombras são calculadas uma vez.
- **A cena baixa depois do carregamento**, com o navegador ocioso, porque a seção fica logo abaixo da abertura.

### Medições de 2026-12-11

Versão de produção local, Edge, GPU integrada Intel, sem limite de rede. `npm run medir` repete o teste.

| Item | Medido | Meta |
|---|---|---|
| JavaScript inicial comprimido | 198 KB | 180 KB, **acima** |
| Cena 3D | 241 KB de código, sem modelo | 250 KB |
| Retrato, duas imagens | 110 KB | 120 KB |
| CLS | 0 | 0,1 |

A taxa de quadros medida sem limite passou de 220 por segundo a 2160×1350. O computador estava com 14% de bateria e limitava o navegador a 30, até em página vazia. Falta medir em celular real, com rede lenta, e no Safari.

## Boneco e cursor vivo (abertura aprovada em 2026-12-14)

- O original está em `referencias/personagem-v3/modelo.glb` (Meshy 7.5, licença privada, plano pago: sem crédito obrigatório). `scripts/preparar-boneco.mjs` reduz a malha, marca cabeça, braços e cabelo e grava `boneco.bin` e as duas texturas em `public/media`.
- `scripts/retrato-boneco.mjs` refaz `boneco.webp` e `boneco-celular.webp` (abertura) e `fim.webp` e `fim-celular.webp` (final), usadas antes da cena carregar, sem WebGL, sem JavaScript e no modo calmo. Rode depois de mudar aparência, peças ou câmera.
- `src/scene/boneco/face.ts` redesenha olhos, pálpebras e boca sobre a textura. As medidas vêm do modelo: se ele mudar, precisam ser refeitas.
- `encontro.ts` e `ritmo.ts` têm as regras puras; `montagem.ts`, a janela e as peças; `EncontroStage.ts` desenha só enquanto há interação.
- As versões recusadas do boneco foram apagadas na limpeza de 15/12/2026. **Não apague** `personagem-v3`, `personagem-amor` e `telas`, em `referencias`: os scripts partem desses originais.
- **Visita secreta ("amor"):** `scripts/preparar-visita.mjs` gera `visita.*` a partir de `referencias/personagem-amor/modelo.glb`; `scripts/modelo.mjs` tem o que os dois bonecos dividem. `scripts/retrato-visita.mjs` refaz `amor.webp`, a versão parada. `abraco.ts` é o roteiro (puro), `alcance.ts` dobra os braços até um ponto, `Visita.ts` e `rostoVisita.ts` são o corpo e o rosto. Os 831 KB da visita só são baixados quando alguém digita "am".

Medido no Edge, em produção local: modelo e texturas 645 KB, 60 quadros por segundo. Falta celular real, Safari e Firefox.
