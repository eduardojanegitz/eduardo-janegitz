# Decisões

Só entra em "Aprovadas" o que Eduardo confirmou. O resto é proposta.

## Aprovadas

| Data | Decisão |
|---|---|
| 2026-12-11 | Marca e assinatura: Eduardo Janegitz |
| 2026-12-11 | Site em português, com versão em inglês |
| 2026-12-11 | DeResenha é o projeto de maior destaque para ele |
| 2026-12-11 | Sensação principal: preciso e elegante |
| 2026-12-11 | Direção artística: união de "Seis cordas" e "Dois takes" |
| 2026-12-11 | Monograma: ideia "Traço único", ainda sem desenho fino |
| 2026-12-11 | Fundo: noite na abertura, azul do céu nas áreas pessoais |
| 2026-12-11 | Seis áreas: Sobre, Trajetória, Projetos, Roda, Estante, Contato |
| 2026-12-11 | Tipografia: Rufina com Archivo |
| 2026-12-11 | Fase 3: mapa, wireframes, sistema de movimento e stack, com início dos protótipos |

Monograma, fundo, áreas e tipografia foram recomendados e aceitos com "pode seguir", sem resposta item a item. Podem ser revistos.

## Em discussão

- Elemento 3D: manter o interior do violão (protótipo pronto) ou trocar pelas lâminas
- Foco principal em vaga, com profundidade para clientes e devs
- Protótipos da Fase 4: abertura, entrada no violão e troca de página
- PedeAí! e Duossie como segundo e terceiro projetos

## Pendências de conteúdo

- Stack usada de fato no trabalho atual (currículo e GitHub divergem)
- Um caso profissional que possa ser contado publicamente
- Livros que entram na Estante (só *Clean Architecture* é conhecido)
- Vídeo tocando violão sem legenda, closes do violão e acordes gravados por ele

## Revisão de design (proposta de 2026-12-13, aguardando aprovação)

Eduardo achou o design dos protótipos amador e gostou de algumas ideias. Estudo em `/nova`, ao lado da versão anterior:

- **Retrato:** foto em alta resolução, em tela cheia. O toque transforma a foto em cordas cuja espessura desenha o rosto sorrindo. Substituiria as lâminas.
- **Cor:** lilás `#DCD9EA`, tinta `#150E20`, laranja `#FF4A0D`. Substituiria a noite com âmbar.
- **Tipografia:** só Archivo, no eixo de largura. As letras alargam perto do cursor. A Rufina sairia.
- **Sem decisão ainda:** redesenho do interior do violão e das demais áreas.

### Resposta de Eduardo em 2026-12-13

- **Aprovado:** a linha visual do estudo `/nova` ("ficou bem melhor, pode seguir um pouco nessa linha").
- **Aprovado:** um personagem no espírito dos Memojis é o protagonista e interage com o site, com acabamento próximo ao dos produtos da Apple. As fotos continuam, em segundo plano.
- **Em avaliação:** o estudo `/personagem`, com a aparência do personagem e as cenas olá, violão e código.

O personagem é original, modelado a partir das fotos dele. Nenhum arquivo da Apple é usado.

Na primeira versão Eduardo gostou da ideia e achou o personagem feio. O rosto foi refeito: formas mais redondas, olhos maiores, sorriso aberto em repouso, barba aparada, corpo menor. Aguardando avaliação. Alternativa se ainda não agradar: modelo feito por gerador de 3D por IA ou por artista, mantendo cenas e interações.

Depois disso, Eduardo quis usar o Memoji do iPhone. A licença do iOS 26 proíbe publicar mesmo sem fins lucrativos, então não foi adotado. Ele aprovou testar um gerador de 3D; comparação e pedido em `docs/teste-gerador.md`. A escolha do serviço ainda depende dele.

**Aprovado por Eduardo em 13/12/2026:** a aparência do personagem gerado no Meshy (segunda imagem, modelo Meshy 7.5). A assinatura do plano pago e a troca no site ainda não foram decididas.

Eduardo preferiu não assinar o Meshy (13/12/2026). O modelo grátis foi pintado por código e aguarda a avaliação dele; a licença CC BY 4.0 pede crédito no site.

**Aprovado por Eduardo em 13/12/2026:** colocar esse modelo em `/personagem`, com crédito pequeno ao Meshy. Feito no estudo local; nada foi publicado. A versão anterior está em `referencias/personagem-v1/`.

## Mudança de rumo (14/12/2026)

- Eduardo viu o personagem em `/personagem` e **não gostou**. O estudo fica guardado, sem evoluir.
- **Decidido por ele:** o violão não é o objeto principal; é só um hobby. O centro do site é o trabalho dele, podendo mencionar IA. Ele quer um personagem no espírito do memoji e 3D.
- **Em avaliação:** três aberturas em `referencias/propostas/`: teclado que é o menu, janelas de trabalho, cursor vivo. São imagens paradas, com o personagem atual no lugar do definitivo.
- **Em aberto:** o que não agradou no personagem e como ele usa IA no trabalho. Sem isso, o site não afirma nada sobre IA.

### Resposta de Eduardo em 14/12/2026

- **Aprovado:** o conceito "cursor vivo". O cursor do visitante vira um personagem 3D que representa a IA como parceira de trabalho.
- **Personagem:** achou feio, estranho e sem semelhança. Causa: o pedido ao gerador descrevia topete volumoso e barba cheia, diferentes das fotos. Rosto, cabelo, barba e sobrancelha foram refeitos por código olhando as fotos, sem enviá-las a nenhum serviço. **Aguarda avaliação.** A versão anterior está em `referencias/personagem-v2/`.
- **IA, fato confirmado por ele:** usa IA no trabalho apenas para programar. Ele quer mostrar também algo que o mercado pede. Não escrever experiência que ele não tem. Proposta, aguardando aprovação: o cursor vivo ser um assistente de verdade, feito por ele, que responde sobre os projetos. Exige servidor, chave de API e custo por uso.

Eduardo não gostou do boneco refeito por código e gerou as próprias imagens a partir da foto dele: `referencias/personagem-v3/semelhanca.webp` (realista demais) e `estilo.webp` (candidata para o 3D). Falta ele aprovar a imagem, o envio ao gerador de 3D e o plano pago.

Em 14/12/2026 Eduardo assinou o Meshy e autorizou enviar `estilo.webp`. Modelo gerado no Meshy 7.5 com textura 2K, licença **privada**. **Modelo aprovado por Eduardo** em 14/12/2026, com autorização para baixar. Pontos vistos: sobrancelha um pouco séria, nuca lisa demais, pontinhos claros em emendas do cabelo.

Teste de movimento em `/cursor` (local): boneco articulado a partir do modelo aprovado, cursor vivo e peças de interface. Gerado por `scripts/preparar-boneco.mjs` (33 MB viram cerca de 650 KB). **Boneco em movimento aprovado por Eduardo** em 14/12/2026 como base da abertura.

**Abertura aprovada por Eduardo** em 14/12/2026: quem visita arrasta quatro peças (figura, chave, botão e conversa) para uma janela; o boneco aponta o lugar, acena com a cabeça a cada encaixe e comemora no fim. Também funciona por toque e pelo teclado. Ela abre a página em `/cursor`; `/personagem` leva para lá. O boneco recusado saiu do site e está em `referencias/personagem-v4/`.

### Depois da abertura (14/12/2026)

Três caminhos em `referencias/propostas/opcao-1.png`, `opcao-2.png` e `opcao-3.png`:

1. **Dentro da janela** (recomendado): a janela montada cresce e vira o site; cada peça abre uma parte. Figura: projetos. Chave: trabalho e vida. Botão e conversa: contato.
2. **Ele apresenta:** cada parte ocupa a tela, com cor própria, e o boneco aponta o conteúdo.
3. **Letra grande:** o boneco abre e fecha o site; no meio, só tipografia, projetos e fotos.

**Escolhido por Eduardo em 14/12/2026: "Dentro da janela".** Construído em `/cursor`, **aguarda avaliação dele**. Com a rolagem, as peças se encaixam sozinhas, a janela 3D cresce e dá lugar a uma janela em HTML, com menu Sobre, Projetos e Contato; o boneco fica ao lado. Com a janela pronta, clicar numa peça leva à parte dela.

Fatos confirmados por ele no mesmo dia:

- É desenvolvedor desde 2023.
- Fez sozinho o PedeAí! e o Duossie.
- LinkedIn, GitHub e e-mail podem aparecer no site. O telefone continua sem autorização.

Propostas ainda sem aprovação: os textos da janela, escritos a partir das páginas públicas dos projetos, e os desenhos simples no lugar das telas reais do DeResenha, do PedeAí! e do Duossie.

**Retorno de Eduardo em 14/12/2026:** gostou da página dentro da janela; apontou só os projetos desconfigurados em painel estreito. Corrigido: o conteúdo segue a largura da janela, e telas de até 840 px usam o boneco embaixo. Textos e imagens dos projetos continuam pendentes.

### Projetos confirmados por Eduardo em 14/12/2026

DeResenha, Meluno (mesma ideia do Splitwise), Duossie (jogo de detetive em dupla, cada pessoa com as próprias evidências), Pediste (cardápio digital), AeroDev e o clone da página do iPhone. Ele enviou uma tela de cada; os originais estão em `referencias/telas/`.

- **Feito:** os quatro primeiros têm painel próprio com tela real; AeroDev e iPhone ficam juntos em "Estudos". As imagens nítidas saem das páginas públicas com `scripts/telas-projetos.mjs`.
- **Pediste e PedeAí!:** são o mesmo produto, e o nome atual é Pediste (confirmado por Eduardo em 14/12/2026). O link e a demonstração ainda vêm de `pedeai-lp`, que mostra o nome antigo.
- **Meluno:** feito sozinho (confirmado por Eduardo em 14/12/2026).
- **Aguarda confirmação:** se o AeroDev partiu de um curso.

## Fase 5, desenvolvimento

**Aprovado por Eduardo em 14/12/2026:** o protótipo e o início do desenvolvimento, nesta ordem: página inicial, estudo do DeResenha, Sobre, inglês, ajustes finais. Publicar é uma decisão separada.

- **Feito:** a janela é a página inicial; os protótipos foram para `referencias/prototipos/`, inteiros.
- **Feito, aguarda avaliação:** estudo do DeResenha no visual novo, com fatos conferidos no repositório público. Os motivos das escolhas não foram escritos, porque só ele pode contar.
- **Pendente:** textos do Sobre, autoria do DeResenha, origem do AeroDev.

### Sobre e estudo (14/12/2026)

- **Aprovado por Eduardo:** o estudo do DeResenha.
- **Fatos ditos por ele:** técnico em Desenvolvimento de Sistemas iniciado em 2020; tecnólogo em Análise e Desenvolvimento de Sistemas na Facens iniciado em 2021; full stack na Vitafor; Node, Nest, PHP, SQL, JavaScript, React, Next; conhece VTEX, TikTok Shop, IDWorks e Mega; fez credenciamento, entregas de cestas de Natal, automação de requisições de visitas online e go-lives de e-commerce; atua com o B2C; quer vagas no exterior e freelance. Fez o DeResenha sozinho. Fez o AeroDev seguindo um vídeo, para aprender 3D.
- **Feito, aguarda avaliação:** três quadros do Sobre (`src/content/about.ts`), Contato e AeroDev.
- **IA:** ele pediu algo que valorize o currículo. O site diz só "Uso IA para programar", que é o fato confirmado. Proposta: construir o assistente de IA do site, que viraria experiência real.
- **A confirmar:** se concluiu os dois cursos, se a Vitafor pode ver que ele busca vagas e se os sistemas internos podem ser citados.

### Sobre mais fundo e "Fora dele" vivo (14/12/2026)

Eduardo gostou da direção, mas achou o Sobre raso e a frase "Uso IA para programar" seca. Pediu olhar de recrutador e muito mais movimento no "Fora dele". **Feito, aguarda avaliação:**

- **Trabalho** (`src/content/about.ts`): resumo, o que resolve, caminho e ferramentas. Fontes: respostas dele, currículo em PDF e README público do GitHub.
- **Fora dele** (`src/features/sobre/`): violão com cordas que respondem e vídeo dele sem som; fotos para arremessar; jogo de reflexo da largada. O boneco reage (`EncontroStage.react`).
- **Vídeo:** trecho de 14,3 a 25,5 s do arquivo que ele enviou, sem as legendas e sem o áudio, porque a música é de outra pessoa. Gerado por `scripts/clipe-violao.mjs`. O som das cordas é sintetizado e começa desligado.
- **A confirmar:** cargo "Pleno I" e nível de inglês (o currículo é de maio de 2025); a frase sobre IA; se a Vitafor pode ver "vagas no exterior"; se os sistemas internos podem ser citados; as fotos de moletom e de camisa vermelha no site.
- **Confirmado pelo currículo:** faculdade concluída em dezembro de 2023.

**Resposta de Eduardo em 14/12/2026:** gostou muito do novo Sobre e do "Fora dele". Cargo atual: desenvolvedor pleno. Inglês intermediário: entende bastante, conversa menos. **Aprovada** a frase sobre IA. **Autorizadas** as fotos de moletom e de camisa vermelha. **Proibido no site:** dizer que procura vagas no exterior e citar os sistemas internos da Vitafor (credenciamento, cestas, visitas online). Os textos ficaram genéricos, e o Contato fala só de projetos freelance.

**Correção de Eduardo em 14/12/2026:** ele está na Vitafor desde 2019, quando entrou como auxiliar de expedição, e quer isso no site, porque entender o operacional foi importante. Em 2022 passou para a TI. Tem mais de quatro produtos, e o trabalho na Vitafor não é fazer esses produtos: o site separa as duas coisas e não dá número. O título do Sobre virou "Da expedição ao código." (proposta, aguarda aprovação).

### Versão em inglês (14/12/2026)

**Aprovado por Eduardo em 14/12/2026:** os textos do Sobre (incluindo o título "Da expedição ao código.") e o início da versão em inglês em `/en`, com botão discreto de idioma. O português é a página principal e o site não troca de idioma sozinho.

**Feito, textos em inglês aguardam a leitura dele:**

- Textos em `src/content/pt.ts`, `en.ts` e `estudo.ts`. O TypeScript acusa se faltar uma tradução.
- Dois layouts raiz, `src/app/(pt)` e `src/app/en`, com o documento comum em `src/ui/Raiz.tsx`. O estudo fica em `/en/projects/deresenha`.
- O botão da janela leva para a mesma parte no outro idioma.
- O título virou "From shipping boxes to shipping code.", um jogo de palavras que não é tradução literal.
- As telas dos projetos continuam em português, porque os produtos são em português. O estudo em inglês avisa isso.

**Aprovado por Eduardo em 14/12/2026:** os textos em inglês.

### Ajustes finais (14/12/2026)

**Feito, aguarda avaliação:** imagem de compartilhamento (`scripts/compartilhar.mjs`), dados para Google nos dois idiomas, `sitemap.xml`, `robots.txt`, ícone nas cores aprovadas e página de erro bilíngue ("Essa peça não está aqui.").

- **Buscadores bloqueados** até a publicação: `published` em `src/content/site.ts` só vira `true` com autorização de Eduardo.
- **JavaScript inicial:** 157 KB, com a saída do GSAP (meta: 180 KB).
- **Falta:** Safari, Firefox e celular real.

**Eduardo em 14/12/2026:** ele mesmo testa Firefox, Safari e celular. Não baixar os navegadores de teste.

**Revisão final (14/12/2026):** axe-core sem problemas reais (`referencias/propostas/acesso.mjs`); cache de um dia para `/media`; cabeçalhos de segurança; `referencias/` fora do GitHub e da Vercel, porque tem fotos pessoais.

**Publicação, em aberto.** O domínio e o site atual já estão na Vercel. O site atual tem uma página só, com âncoras, então nenhum endereço antigo precisa de redirecionamento. Passos propostos, cada um com autorização dele: repositório no GitHub, endereço de teste na Vercel, troca do domínio e `published: true`.

### Nova identidade visual (14/12/2026, em avaliação)

Eduardo disse que gostou mais do azul e pediu para reformular a identidade, com logo novo. Três propostas em `referencias/propostas/identidade-{1,2,3}.png`: Parceiro (cursor com rosto, Fredoka), Encaixe (E e J que se encaixam, Anybody) e Olhar (pingo do j como olho, Mona Sans). Nada foi aplicado ao site; a escolha depende dele.

**Retorno de Eduardo:** gostou mais da Olhar e também do E e J juntos; pediu mais opções antes de decidir. Segunda rodada em `referencias/propostas/logos-ej.png` (logos A a F) e `aberturas-ej.png` (quatro cores de nome). Escolha ainda em aberto.

**Terceira rodada (pedido: "mais opções"):** nove logos, G a O, em `referencias/propostas/logos-mais.png` e quatro aberturas em `aberturas-mais.png`. Escolha ainda em aberto.

**Retorno de Eduardo (15/12/2026):** os logos lembram o antigo do Esporte Interativo; quer algo mais bonito e memorável. O par "E + j com pingo" em azul e amarelo foi abandonado. Quarta rodada: Enter, Tecla, Cara e Cordas, em `referencias/propostas/simbolos.png` e `simbolos-aberturas.png`, com coral no lugar do amarelo. Escolha ainda em aberto.

**Quinta rodada (pedido: "mais opções"):** Caixa, Cursor, Laço e Disco, em `referencias/propostas/simbolos-5.png` e `simbolos-aberturas-5.png`. Escolha ainda em aberto.

**Retorno de Eduardo:** o logo não precisa ter relação com tecnologia. Finalistas recomendados, em ordem: Cordas, Caixa, Cara e Laço (`referencias/propostas/finalistas.png`). Escolha ainda em aberto.

**Retorno de Eduardo:** quer algo mais parecido com a quarta opção, o Laço. Sexta rodada: Lapidado, Pena, Fita e E e J ligados, em `referencias/propostas/assinaturas.png` e `assinaturas-aberturas.png`. Escolha ainda em aberto.

**Retorno de Eduardo (15/12/2026):** gostou mais do E e J ligados e pediu o "Janegitz" também como assinatura. Sétima rodada: seis logos (Encorpado, Lacinho, Cruzado, Rubrica, Pena e Fita) em `referencias/propostas/rubricas.png`; quatro versões do nome, desenhadas à mão em curvas, em `janegitz-assinado.png`; e os pares na abertura em `rubricas-aberturas.png`. Escolha ainda em aberto. Nada foi aplicado ao site.

**Escolha de Eduardo (15/12/2026):** "gostei da última opção, siga dessa maneira". Entendido como a opção 4 da abertura: logo **Cruzado** e nome "Janegitz" na **Mesma caneta**, em azul. Falta ele confirmar essa leitura.

**Refinamento proposto, aguarda aprovação para aplicar ao site:** `referencias/propostas/final-marca.png` (logo, nome e ícones), `final-telas.png` (cinco tamanhos de tela) e `final-escrita.gif` (o nome se escreve uma vez na abertura). No ícone da aba, só o J do nome, porque o E e J some em 16 px. A escrita do nome seria uma nova exceção à regra de movimento.

**Defeito encontrado no site atual:** no celular, as pernas do boneco cobrem parte do texto "Monte a janela" e do botão "Encaixar peça". Corrigir junto com a nova identidade.

**Retorno de Eduardo (15/12/2026):** gostou do conjunto, mas o "Eduardo" em letra reta, no canto, não combina com o "Janegitz" assinado. Três opções em `referencias/propostas/final-eduardo.png`: (1) escrito à mão, menor, encaixado sobre o "aneg"; (2) letra reta no mesmo encaixe; (3) "Eduardo Janegitz" como uma assinatura só, em uma linha no computador e duas no celular. Recomendada: a 3. Escolha ainda em aberto.

**Aprovado por Eduardo em 15/12/2026:** o "Eduardo" encaixado, à mão, entre o J e o pingo do i (opção 1), com a identidade azul aplicada ao site.

**Aplicado em 15/12/2026, aguarda avaliação dele no site:**

- **Marca:** logo Cruzado (E e J) no topo; "Eduardo Janegitz" assinado na abertura, que se escreve uma vez em menos de dois segundos e aparece pronto no modo calmo; só o J no ícone da aba. Tudo sai de `scripts/marca.mjs`.
- **Cores:** azul `#3f7bff`, tinta `#0b1230`, névoa `#d9e2f7`, coral `#ff8f6b`, papel `#f4f7ff`, sombra `#b9c6e6`. As variáveis mudaram de nome: `--azul`, `--nevoa`, `--coral`. As luzes do jogo da largada usam coral.
- **Fonte:** Mona Sans no lugar da Archivo.
- **Barra da montagem** em celular e tablet: escura, abaixo da cena, porque as pernas do boneco cobriam o botão.
- **Imagens refeitas:** reservas do boneco, imagem de compartilhamento e ícone do iPhone.
- **Medidas:** JavaScript inicial 159 KB; LCP 0,36 s no computador e 0,84 s no celular lento emulado; 60 e 59 quadros por segundo.

**Retorno de Eduardo (15/12/2026):** gostou da identidade aplicada. Achou estranha a janela no meio da rolagem, e era mesmo: a cena a esticava, e o que era redondo virava oval.

**Corrigido, aguarda avaliação:** a janela 3D agora muda de tamanho sem deformar cantos e bolinhas (`scene/boneco/painel.ts`), e termina com as medidas e as cores da janela em HTML. No fim da rolagem, os desenhos das peças encolhem e o texto do site aparece no lugar. Os recuos das peças em `montagem.ts` (`fromInset`) precisam ser iguais aos de `Janela.module.css`.

**Aprovado por Eduardo em 15/12/2026:** a transição da janela ("ficou boa") e a identidade azul aplicada ("eu gostei"). Faltam os testes dele em celular real, Safari e Firefox, e a publicação.

**Pedido de Eduardo (15/12/2026):** as palavras não devem aparecer todas de uma vez na transição; quer uma animação que impressione.

**Feito, aguarda avaliação:** quando a janela vira o site, o cursor 3D toca em cada peça (Projetos, Fora do código, Contato, Sobre), a peça afunda e a palavra salta letra por letra. O boneco acompanha com o olhar e concorda no fim. Os tempos vêm de `scene/boneco/passeio.ts`, usados pela cena e pelo CSS. Os links funcionam durante a animação, e quem vai para outra parte interrompe o passeio.

**Eduardo gostou da animação das palavras (15/12/2026).**

## Easter egg "amor"

**Pedido de Eduardo (15/12/2026):** ao digitar "amor" em qualquer lugar do site, outra pessoa em 3D entra, abraça o boneco, dá um beijo e sai. Mesmo processo do boneco dele: imagem gerada por ele, Meshy privado, aprovação e animação.

**Decidido:** beijo na bochecha. O que segue em aberto está no fim desta seção.

**Aprovado por Eduardo (15/12/2026):** o beijo é na bochecha.

Primeira imagem recebida: `referencias/personagem-amor/primeira.webp`. Boa como referência do rosto e do cabelo. Antes do 3D, pedir: rosto reto para a frente, cabeça na mesma proporção do boneco dele, cabelo atrás dos ombros e em mechas grossas. Nada foi enviado ao Meshy.

Imagens de frente e de lado recebidas em 15/12/2026 (`frente.webp`, `lado.webp`): pose, proporção e cabelo corrigidos, boas para o 3D. Faltam a vista de costas, quem é mais alto, a autorização da pessoa e o ok para enviar ao Meshy. Nada foi enviado.

**Autorizado por Eduardo (15/12/2026):** enviar as três vistas ao Meshy e gerar por 35 créditos; a pessoa autorizou, segundo ele. Frente e lado já foram anexadas (modo privado). A geração espera a vista de costas ou o ok para gerar sem ela.

**Modelo gerado, aprovado e baixado com autorização de Eduardo (15/12/2026):** Meshy 7.5, três vistas, textura 2K, licença privada, 35 créditos (sobraram 1.497). A vista de costas veio com a cabeça menor que a da frente; foi remontada na mesma proporção por `referencias/personagem-amor/iguala.mjs` (original em `costas-original.webp`).

**Cena montada (15/12/2026), aguarda avaliação de Eduardo:** entra pela esquerda, abraça, beija a bochecha, acena e sai, em 9,6 s. Ele fecha os olhos no abraço, cora no beijo e acena de volta; o cursor fecha os olhos na hora do beijo. No modo calmo ou sem WebGL aparece uma imagem parada por 6 s.

**Abraço refeito (15/12/2026), aguarda avaliação:** Eduardo achou a primeira versão estranha. Agora os dois ficam de frente um para o outro, o braço dele envolve o ombro, os dela passam por baixo, em volta da cintura, e ela se aninha no rosto dele antes de subir para o beijo.

**Rostos corrigidos (15/12/2026), aguarda avaliação:** Eduardo achou melhor, mas os rostos ainda se atravessavam. As distâncias em `momentAt` (`gap`, `front`) agora vêm da medida entre as duas cabeças em vários instantes da cena: as faces só encostam, e só o cabelo dela cede. Mudar escala, altura ou pose da cabeça exige medir de novo. Em tela estreita os dois sobem juntos para o abraço caber.

**Decidido por Eduardo (15/12/2026):** no celular, a visita aparece ao segurar o dedo no boneco por cinco segundos (`HOLD`, em `abraco.ts`). Arrastar, rolar ou soltar antes cancela.

**Ainda sem resposta de Eduardo:** quem é mais alto (a visita está um pouco mais baixa, por suposição; ajuste em `VISIT`, em `EncontroStage.ts`), se "love" também vale em inglês e a confirmação de que a pessoa concorda em aparecer no site publicado.

## Limpeza (15/12/2026)

A pedido de Eduardo, saíram de `referencias/` as versões recusadas do boneco (v1, v2 e v4), os protótipos, os testes do gerador e as imagens de propostas já decididas. Este documento ainda cita esses caminhos como histórico; os arquivos não existem mais na pasta.

## Chegada na janela (16/12/2026)

Eduardo apontou atraso e travamento quando o cursor toca as peças, e que quem rola rápido perde essa parte. Ele pediu para controlar a velocidade. **Aprovado por Eduardo ("ficou bom"):** o cursor chega antes, as palavras aparecem em cerca de metade do tempo e a rolagem para na janela até elas surgirem. Falta testar o impulso do dedo em celular real. Detalhes em `docs/motion-system.md`. Depois da chegada, o cursor volta para o lado do boneco e não fica sobre os textos (`awaits`, em `passeio.ts`).

## Cinco melhorias (16/12/2026)

**Aprovado por Eduardo:** fazer as cinco, uma de cada vez, começando pela primeira. A referência é a forma de pensar do site do Lando Norris, sem nenhum material dele.

1. **Passar o cursor no boneco.** Eduardo achou estranhas e recusou duas versões, já removidas: ver a malha 3D por dentro e a pele ceder como massinha. **Aprovou o "toca aqui"** depois de ver o GIF: ele ergue a mão e bate com o cursor. Feito.
2. **O site muda de cor com cada projeto.** Entre o fundo na cor de destaque do projeto e o fundo igual ao da tela dele, **Eduardo escolheu a cor viva**: rosa no DeResenha, verde no Meluno, dourado no Duossie e laranja no Pediste; nos Estudos e nas outras partes, o azul. Feito e aprovado em 16/12/2026.
3. **Um final:** a janela volta às mãos do boneco e a assinatura se escreve de novo. Entre a janela nas mãos e um "toca aqui" de despedida, **Eduardo escolheu a janela nas mãos**, com os três contatos e o botão "Voltar ao começo". Feito e aprovado em 16/12/2026, com as mãos apertando os lados da janela.
4. **A trajetória vestida no boneco:** caixa na expedição, headset no suporte e notebook no desenvolvimento. Entre um objeto por vez e os objetos se acumulando, **Eduardo escolheu um por vez**. A caixa não tem nome nem marca. Eduardo pediu degraus com a mesma subida e um ritmo melhor: ficou um giro da roda por degrau. Feito e aprovado em 16/12/2026.
5. **Cada projeto como objeto 3D:** entre segurar o objeto nas mãos e mostrá-lo no alto, com a seta na mão do boneco, **Eduardo escolheu no alto** e pediu os seis personagens do DeResenha (Bolota, Tijolo, Pino, Meia-Lua, Cápsula e Estrela). Os gorros de Natal da imagem enviada ficaram de fora. Meluno tem o passarinho, Duossie as lupas, Pediste a comanda e Estudos um avião de papel. Feito e aprovado em 16/12/2026.

### Próximas ideias (16/12/2026)

**Decidido por Eduardo:** o site não diz mais que ele aceita freelance. Saiu do Sobre e do Contato, nos dois idiomas.

**Aprovado por Eduardo:** fazer as cinco, nesta ordem, e ver antes como ficaria um fundo em gradiente.

1. **A história dos projetos:** o porquê de cada um, com as palavras dele. A do DeResenha foi escrita com as respostas dele e aprovada em 16/12/2026: os jogos que ele fazia com os amigos, de 19 para 33 jogos, a dificuldade de achar a identidade visual e os personagens, inspirados no Perguntados, com nomes tirados das formas.
2. **Brincar com os objetos dos projetos:** cada um responde ao clique. O personagem do DeResenha pula, dá a volta e troca de cara, o passarinho bate as asas, as lupas se separam e se juntam, a última etapa da comanda é marcada e o avião dá um looping. Feito e aprovado em 16/12/2026.
3. **Uma passagem entre a página inicial e o estudo**, com a turma do DeResenha indo junto: os seis saltam de cima do boneco, o verde da capa toma a tela, e eles pousam nos celulares do estudo, onde passam a morar. A volta continua com a cortina de lâminas. Feito e aprovado em 16/12/2026.
4. **O site perceber a hora.** Entre luminária, luar e luz da tela, **Eduardo escolheu a luminária**: das 18h às 6h, pelo relógio de quem visita, o fundo vira azul-escuro, uma luz amarelada acende atrás dele e o sobrenome fica amarelo. A janela continua clara, e cada projeto mantém a sua cor. Parado há 9 s, ele boceja uma vez. Feito e aprovado em 16/12/2026.
5. **Sons curtos, desligados por padrão.** Entre massinha, blocos de madeira e violão, **Eduardo escolheu o violão**: cada peça da janela toca uma nota, a última completa o acorde, e o "toca aqui" tem uma palma. O botão fica ao lado de "Encaixar peça", vale também para o violão de "Fora dele", e a cada visita começa desligado. Feito e aprovado em 16/12/2026.

**Fundo em gradiente:** entre luz atrás do boneco, duas cores por projeto e ondas, **Eduardo escolheu a luz**. Feito e aprovado em 16/12/2026.

### "Fora dele" (16/12/2026)

Eduardo pediu para focar nessa parte. Propostas: (1) um objeto por quadro nas mãos do boneco, (2) arrumar a mesa de fotos e as legendas, (3) desafiar o tempo dele na largada, (4) dar lugar à academia ou tirá-la.

**Aprovado por Eduardo:** os três objetos, em imagem, com o pedido de cuidar das mãos. O violão é tocado quando alguém passa pelas cordas, a câmera dispara o flash ao embaralhar as fotos, e o volante repete as luzes da largada e vira quando a pessoa larga. Feito em 16/12/2026. Eduardo estranhou a mão aberta atrás do braço do violão; os dedos ganharam juntas e agora o seguram. Aprovado em 17/12/2026.

**Mesa de fotos:** entre "espalhadas" e "uma em destaque", Eduardo escolheu as espalhadas (17/12/2026): as quatro legendas à vista e o convite "Pegue uma foto e jogue.". Feito e aprovado em 17/12/2026.

**Falta a resposta de Eduardo:** onde foi cada foto.

**Desafio da largada:** o melhor tempo de Eduardo é 199 ms, no computador (17/12/2026). Entre "só nas palavras" e "duelo na pista", ele escolheu o duelo: duas faixas correm, e quem reage antes vai mais longe. Se a pessoa ganha, o boneco se assusta e comemora; se perde, ele ri. Abaixo de 100 ms é chute e não conta. Feito e aprovado em 17/12/2026.

**Academia:** Eduardo decidiu tirar do site (17/12/2026). A frase saiu inteira: a fotografia já tem a mesa de fotos.
