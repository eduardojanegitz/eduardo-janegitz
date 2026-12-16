# Site de Eduardo Janegitz

Responda em português do Brasil. Leia `docs/decisions.md` antes de mudar algo criativo ou estrutural.

## Regras do projeto

- Decisões criativas, estratégicas ou estruturais são de Eduardo: apresente opções e recomendação, e espere a aprovação. Só registre como aprovado o que ele confirmar.
- Não publique nem substitua o portfólio atual sem autorização explícita.
- Não invente experiências, números, clientes ou tecnologias. Texto sem fonte fica marcado como pendente.
- Não publique o telefone do currículo sem perguntar. E-mail, LinkedIn e GitHub foram autorizados em 14/12/2026.
- O site não diz que Eduardo procura vagas (14/12/2026) nem que aceita freelance (16/12/2026), e não cita sistemas internos da Vitafor (14/12/2026).
- Nenhum material do site do Lando Norris ou de The Last of Us.

## Código

- O movimento responde a quem visita (ponteiro, toque, rolagem). As exceções são o nome se escrevendo e o aceno na abertura, o piscar, o bocejo da noite (uma vez) e a chegada dos quadros "Fora dele" (um acorde e as fotos caindo na mesa, uma vez).
- Toda animação tem versão para `prefers-reduced-motion`, e o conteúdo existe em HTML sem WebGL e sem JavaScript.
- Regras de movimento são funções puras (`scene/boneco/encontro.ts`, `scene/boneco/ritmo.ts`), com testes.
- Nada de laço de animação rodando em repouso. A cena 3D só desenha enquanto está acordada (`EncontroStage.wake`).
- Three.js só entra por importação dinâmica. Não importe `three` fora de `src/scene`.
- A regra de tela estreita existe em quatro lugares e precisa ser igual: `isCompact` em `scene/boneco/encontro.ts`, o `@media` de `Janela.module.css`, o da barra da montagem em `Encontro.module.css` e o `source` em `Encontro.tsx`.
- O lugar de cada peça na janela existe em dois lugares e precisa ser igual: `fromInset` em `scene/boneco/montagem.ts` e os `inset` de `Janela.module.css`.
- O nome assinado, o logo e os ícones saem de `scripts/marca.mjs`. Mude o desenho lá e rode o script; não edite `src/ui/marca.ts`.
- Todo texto visível mora em `src/content` (`pt.ts`, `en.ts`, `estudo.ts`). Mudou em um idioma, mude no outro.
- CSS Modules com as variáveis de `styles/global.css`. Sem Tailwind.

Antes de entregar: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` e `npm run test:e2e`.
