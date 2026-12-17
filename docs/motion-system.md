# Sistema de movimento

Status: aprovado em 2026-12-11. Prototipados: acorde de abertura, retrato, entrada no violão e troca de página.

## Regra

**Nada se move sem ter sido tocado.** Rolar, clicar, arrastar ou passar o cursor são toques. A única exceção é o acorde de abertura.

## Tokens

| Nome | Curva | Duração | Uso |
|---|---|---|---|
| `ataque` | `cubic-bezier(.12,.9,.2,1)` | 180 ms | Resposta imediata ao toque |
| `soar` | decaimento exponencial | 2,4 s | Corda vibrando, laranja aceso |
| `girar` | `cubic-bezier(.76,0,.18,1)` | 620 ms | Lâminas |
| `assentar` | `cubic-bezier(.12,.9,.2,1)` | 900 ms | Texto e layout chegando ao lugar |
| `rolar` | linear, presa à rolagem | sem duração | Câmera, trajetória |

Intervalo entre lâminas: 14 ms. Laranja significa apenas "tocado" ou "pode tocar".

## Inventário

| Animação | Onde | Gatilho | Técnica | Celular | Modo calmo |
|---|---|---|---|---|---|
| Afinação | Carregamento | Progresso real | SVG | Igual | Monograma parado |
| Acorde de abertura | Hero | Uma vez por visita | Canvas 2D | Igual | Sem vibração |
| Retrato sério e rindo | Hero | Corda tocada | Canvas 2D | Menos lâminas | Troca direta |
| Manifesto por linhas | Sobre | Rolagem | SplitText | Igual | Texto pronto |
| Trajetória nas cordas | Trajetória | Rolagem, seção fixa | ScrollTrigger | Vertical, sem fixar | Lista |
| Entrada pela boca do violão | Projetos | Rolagem | Three.js | Caminho de câmera curto | Imagem parada |
| Interface e arquitetura | Projetos e casos | Toque ou chave | Lâminas | Deslizar | Troca direta |
| Noite vira dia | Roda | Rolagem | CSS | Igual | Cor final |
| Lombadas que saem | Estante | Cursor, foco ou toque | Flip | Toque abre | Abre sem deslocar |
| Última corda | Contato | Arrastar e soltar | Canvas 2D | Igual | Só os links |
| Troca de página | Todo o site | Link | Lâminas como cortina, Web Animations | 12 lâminas | Corte seco |

## Limites

- Carregamento: no máximo 1,2 s depois que o conteúdo essencial está pronto. Quem volta na mesma sessão não vê a Afinação.
- Troca de página: no máximo 700 ms, e nunca segura a navegação se a página já estiver pronta.
- Uma única seção fixa na rolagem no desktop (Trajetória) e uma ligada à câmera (Projetos).
- Som só depois que a pessoa liga.

## Nome na abertura (15/12/2026)

O nome se escreve uma vez, traço por traço, em 1,6 s (`src/ui/Assinatura.module.css`), só com CSS. No modo calmo ele já aparece pronto. É uma exceção aprovada à regra de que nada se move sem ter sido tocado.

## Palavras da janela (15/12/2026, aguarda avaliação)

Revisto em 16/12/2026, a pedido de Eduardo. Enquanto a janela cresce, o cursor já vai para cima da primeira peça. Ele toca as quatro entre 0,08 s e 0,74 s (`passeio.ts`), sem frear em cada uma, e cada palavra leva 0,5 s mais 22 ms por letra. Repete só se a pessoa volta à abertura e entra de novo. No modo calmo não há cena nem passeio: as palavras já estão lá.

**A rolagem para na janela.** Passados 80% da abertura, ou com um impulso que chegaria lá, a rolagem termina a entrada sozinha (0,35 a 0,8 s) e espera as palavras por cerca de 0,9 s (`READABLE`). Depois volta a ser livre. Voltar para cima nunca é bloqueado, e os links do menu também não. Com mouse e trackpad a regra é `src/motion/entrada.ts`; no toque é o `scroll-snap` do navegador, ligado só durante a chegada (`data-chegada`).

## Visita secreta (15/12/2026, aguarda avaliação)

Responde à palavra "amor" digitada em qualquer lugar da página inicial. No celular, a cinco segundos com o dedo parado no boneco. Dura 9,6 s (`abraco.ts`) e não se repete enquanto a visita está em cena. No modo calmo, uma imagem parada fica 6 s na tela. Leitores de tela recebem uma frase.

## Toca aqui (aprovado em 16/12/2026)

O cursor fica perto e o boneco ergue a mão. Se a pessoa demora, ele balança a mão; depois de uns seis segundos, desiste. Quando o cursor encosta na palma, a mão recua, a seta é jogada para o lado, saem risquinhos e ele sorri. No celular, um toque nele chama a mão, e outro na palma bate.

- As regras ficam em `palma.ts` (tempos, espera entre ofertas e o recuo da seta) e os risquinhos, em `Estalo.ts`.
- Depois de bater ou desistir, ele espera 25 segundos para oferecer de novo; se a pessoa só se afastou, 8.
- Ele não oferece com uma peça na mão, durante o aceno, o passeio do cursor, a visita ou a rolagem, nem dentro da janela no celular, onde a mão ficaria fora da tela.
- No modo calmo não há cena, então também não há gesto.

## A cor de cada projeto (aprovado em 16/12/2026)

Quando um projeto ocupa o meio da janela por 140 ms, o fundo do site passa para a cor dele em meio segundo, e o boneco reage uma vez: ri no DeResenha, faz que sim no Meluno, se surpreende no Duossie e balança no Pediste. A espera evita que a cor pisque para quem rola rápido.

- As cores e os gestos ficam em `content/projects.ts` (`around` e `reaction`). `Encontro.tsx` troca `--fundo` e `--base-janela` no `html` e a cor da barra do navegador.
- A transição fica nos elementos que pintam o fundo, não na variável, para a página inteira não ser recalculada a cada quadro.
- No modo calmo a cor troca sem transição.

## O final (aprovado em 16/12/2026)

Depois do contato, a última página da janela mostra as peças lisas, iguais às da cena. No fim dela a janela 3D assume o lugar, encolhe com a rolagem até as mãos do boneco, que volta ao centro, e a assinatura se escreve de novo. É a abertura ao contrário.

- `despedida.ts` tem as regras (`farewell`, `signs`), com testes. `Montagem.update` recebe em `hold` o lugar das mãos.
- A janela em HTML fica transparente, não escondida, para o teclado ainda alcançar os links dela. Focar um botão do fim rola até ele.
- As mãos apertam os lados da janela, com o polegar por cima da borda (`carry`, em `EncontroStage.ts`). Com as palmas para a frente, ela parecia colada nele.
- Se a visita chegar no fim, ele larga a janela para o abraço e a pega de volta.
- No modo calmo e sem a cena, o fim é uma imagem (`fim.webp` e `fim-celular.webp`), feita por `scripts/retrato-boneco.mjs <endereço> fim`.

## A trajetória no boneco (aprovada em 16/12/2026)

Em "Um degrau por vez", o degrau da vez fica azul e o boneco recebe o objeto da fase: caixa (2019 a 2021), headset (2022) e notebook (2023 e hoje). Um objeto só chega quando o anterior já está saindo.

- `fases.ts` tem as regras, com testes: qual objeto acompanha cada degrau, quanto cada degrau dura e a mola da chegada. Mudou a lista `about.path`, mude `FASES`.
- Com a janela larga, a escada espera na tela por cinco giros da roda: **um giro, um degrau** (`GAP`, em `fases.ts`, e a altura de `.trilha`, que precisam ser iguais). Em coluna ela não espera: acende o degrau que chegou à linha de leitura.
- O degrau acende com 40% do giro andado, sem espera. Um impulso forte não pula degraus, e cada objeto fica um tempo mínimo em cena (`stride`, chamado pela roda em `SmoothScroll.tsx`).
- Passar o mouse ou tocar num degrau também o acende. Quem agiu por último, a rolagem ou o ponteiro, é quem manda.
- Os degraus sobem por igual: o primeiro tem o texto mais longo, e a altura dele é a base de todos.
- Em tela estreita só a cabeça dele aparece. A caixa e o notebook ficam ao lado, com a seta em cima.
- Os objetos são feitos em código (`Trajetoria.ts`), e o logo da tampa vem de `src/ui/marca.ts`.
- Na visita ele larga o objeto e o pega de volta depois. Com um objeto em cena, ele não oferece a mão.
- A espera aumenta a página quando a cena entra. `change`, em `Encontro.tsx`, mantém na tela a parte em que a pessoa está, para os links diretos (`#projetos`) não pararem antes.
- No modo calmo e sem a cena, a escada fica como era: sem espera e com "Hoje" em azul.

## A luz atrás do boneco (aprovada em 16/12/2026)

- São duas camadas, uma clara e uma escura (`--luz` e `--longe`, em `global.css`), por cima da cor lisa. Por isso servem a qualquer cor de projeto, e a troca de cor não mudou.
- A luz segue o boneco: na rolagem da abertura, com `--p`; no fim, com uma transição de 0,9 s. Só `transform` e `opacity` mudam.
- Dentro do site, a camada fica na moldura, com um buraco do tamanho da janela (`.luz`, em `Janela.module.css`).
- Na abertura e no fim não há escuro, para o texto pequeno continuar legível.
- `--ele-x`, em `Encontro.module.css`, repete a largura de `.janela`: mudou uma, mude a outra.

## Os objetos dos projetos (aprovados em 16/12/2026)

- Cada projeto traz o seu objeto quando chega à janela (`Produtos.ts`, feito em código): ele cai do alto e para acima do boneco, no meio da faixa livre. Em tela estreita, sobe por baixo e fica ao lado dele.
- Os seis personagens do DeResenha chegam em cascata e saem juntos (`cascade`, em `fases.ts`). Um projeto só entra quando o anterior já está saindo.
- O boneco olha o objeto chegar. A seta desce para a mão dele, dando a volta por fora do rosto; em tela estreita, sai de cena.
- Depois de chegar, o objeto fica parado e só acompanha de leve o ponteiro.
- Com movimento reduzido ou sem WebGL não há objeto: são enfeite, e o conteúdo do projeto está todo em HTML.

### O clique nos objetos (aprovado em 16/12/2026)

- Os movimentos são funções puras em `jogada.ts`: começam e terminam no lugar. O que muda de vez (a cara do personagem, a etapa marcada) muda no meio da resposta.
- No DeResenha vale o personagem mais perto do clique, e os vizinhos pulam em onda a partir dele. Um novo clique só conta quando a resposta termina.
- Com o mouse sobre um objeto, o ponteiro vira a mãozinha (`data-brinca`).

## A passagem para o estudo (aprovada em 16/12/2026)

- Só o link "Ver o estudo" a usa (`gang`, em `CurtainLink`). As outras trocas de página seguem com a cortina.
- `leap` e `land`, em `src/motion/turma.ts`: a cena empresta o lugar de cada personagem (`lend`), os desenhos assumem e saltam para o meio da tela; com a página nova pronta, cada um pousa no seu `data-pouso`. Leva cerca de 1,8 s.
- Sem a cena, eles saem do próprio link. Com movimento reduzido, a página abre direto, com eles já pousados.
- As telas da capa são decodificadas antes do pouso, para o voo não engasgar.

## A noite e o bocejo (aprovados em 16/12/2026)

- `src/lib/hora.ts` marca `data-noite` no `<html>` antes da primeira pintura. `?hora=22` no endereço mostra a noite a qualquer hora. A troca acontece ao abrir a página, não durante a visita.
- As cores da noite são variáveis em `styles/global.css`; as luzes da cena, `LAMPS` em `scene/boneco/luz.ts`.
- O bocejo (`scene/boneco/bocejo.ts`) é um movimento que ninguém pediu: só à noite, uma vez por visita, depois de 9 s sem ninguém mexer, e só com ele de mãos livres. Dura 3,4 s, e a cena volta a dormir.
- Sem a cena ou com movimento reduzido não há bocejo, e o boneco em imagem recebe a mesma luz por filtro.

## Os sons (aprovados em 16/12/2026)

- Todos saem de `src/lib/som.ts`, feitos por código (cordas por Karplus-Strong), sem arquivos. Um estado só, usado pelos dois botões (`useSom`).
- A cena avisa por `onFit` (peça encaixada) e `onClap` (a batida do "toca aqui"); quem toca é a página.
- Nada soa antes de a pessoa ligar, e a escolha não é guardada. Ao ligar, um acorde mostra o volume.

## Os objetos de "Fora dele" (aprovado em 17/12/2026)

- `Hobbies.ts` guarda os objetos; as regras puras ficam em `hobby.ts`. O quadro no meio da tela decide qual aparece (`hobbyAt`).
- Cada mão fica presa a um ponto do próprio objeto (`PLACES.hands`): se ele balança ou gira, a mão vai junto. No violão, a mão direita da tela se fecha (`mao.ts`): os dedos têm duas juntas e o polegar, uma; a palma fica por baixo do braço, e os dedos, sobre as cordas.
- No celular o objeto fica ao lado do boneco, e a seta sobe, como na trajetória.
- O clarão da câmera é um só, pequeno, e dura menos de meio segundo.
