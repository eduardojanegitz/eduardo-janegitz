# Eduardo Janegitz

Site pessoal em desenvolvimento. Fase atual: desenvolvimento.

## Rodar

```
npm install
npm run dev
```

| Comando | Para quê |
|---|---|
| `npm run build` e `npm start` | Versão de produção |
| `npm test` | Testes das regras de movimento |
| `npm run test:e2e` | Testes no Edge instalado, na porta 3200. Rode o build antes |
| `npm run medir` | Peso e fluidez, com a produção em `localhost:3100` |
| `node scripts/preparar-boneco.mjs` | Refaz o modelo do boneco a partir do original do Meshy |
| `node scripts/retrato-boneco.mjs <url>` | Refaz as imagens de reserva da abertura |
| `node scripts/telas-projetos.mjs` | Refaz as telas dos projetos a partir das páginas públicas |
| `npm run typecheck` e `npm run lint` | Verificação do código |

Exige Node 22.18 ou mais novo.

## Documentos

- [Decisões](docs/decisions.md): o que está aprovado e o que segue em discussão
- [Direção criativa](docs/creative-direction.md)
- [Arquitetura](docs/architecture.md)
- [Sistema de movimento](docs/motion-system.md)
