# Teste do personagem em gerador de 3D

Situação em 13/12/2026: Eduardo aprovou testar um gerador. A escolha do serviço é proposta, e nada foi contratado. O primeiro resultado está no fim.

O teste usa só texto. Nenhuma foto, nome ou e-mail entra no pedido.

## Serviços comparados

| | Meshy | Avatar SDK (MetaPerson) | Tripo |
| --- | --- | --- | --- |
| Preço | Grátis: 100 créditos por mês. Pago: a partir de R$ 54 por mês (Starter) | Pacote de US$ 6, sem assinatura | Não confirmado, o site recusou a leitura |
| Expressões do rosto | Não encontrei menção | 52 expressões e 15 formas de boca, em beta | Não confirmado |
| Licença | Grátis: CC BY 4.0, com crédito ao Meshy. Pago: o modelo é do cliente | Uso comercial permitido | Não confirmado |
| Envios usados para treinar IA | Sim, com opção de recusar por e-mail | Sim, segundo a política de privacidade | Não confirmado |
| Obstáculo | Olhos, boca e piscada teriam de ser feitos aqui | Os termos só aceitam conta em nome de empresa | |

Fontes: [preços do Meshy](https://www.meshy.ai/pricing), [termos do Meshy](https://www.meshy.ai/terms-of-use), [rosto no Avatar SDK](https://avatarsdk.com/facial-rig/), [termos do Avatar SDK](https://avatarsdk.com/eula/), [privacidade do Avatar SDK](https://avatarsdk.com/privacy-policy/).

## Pedido para colar

```text
Original stylized 3D character, friendly young man, full body, standing in a relaxed A-pose, arms away from the body, facing forward. Large rounded head, slightly smaller body, simple soft shapes, premium toy-like finish. Short dark brown hair with a voluminous swept quiff, short on the sides. Neatly trimmed full dark brown beard and mustache close to the jaw. Big expressive brown eyes wide open, soft natural eyebrows, small rounded nose, light warm skin, gentle closed-mouth smile. Open cream jacket over a plain black t-shirt, dark trousers, simple white sneakers. Clean smooth surfaces, matte skin, hair sculpted in a few large locks. Empty hands with five separate fingers. No logos, no text, no accessories, no base.
```

Calça e tênis são só um complemento para o corpo inteiro, porque o site mostra o personagem da cintura para cima.

## O que observar

1. O rosto é bonito e simpático de frente e de lado?
2. Os olhos estão abertos e inteiros?
3. A barba e o cabelo têm borda limpa?
4. A boca está fechada e sem deformação?
5. As mãos têm cinco dedos separados?

Formato para baixar: GLB com textura. Coloque o arquivo em `referencias/gerador/`, que fica fora da pasta publicada.

## Resultado do primeiro teste (13/12/2026)

Feito no Meshy, plano grátis, só com o texto acima (encurtado para caber em 800 caracteres). O site agora gera o 3D a partir de uma imagem, então foram duas etapas: duas imagens (18 créditos) e o 3D da segunda (Meshy 7.5 com textura, 20 créditos). Sobraram 92, contando um bônus de 30.

- Bom: volume de rosto, cabelo, barba e roupa, de frente e de lado.
- A corrigir: mancha cinza no branco de um olho, pedaço cor de pele no cabelo, pontinhos claros nas bordas.
- A verificar depois de baixar: número de polígonos, dedos e se olhos e boca são peças separadas.
- Baixar este modelo exige plano pago. Starter: R$ 54 cobrado por mês, 250 créditos, 20 downloads, licença privada. O grátis só baixa o Meshy 6 Lite, com crédito obrigatório.

Nada foi baixado nem assinado. Eduardo aprovou a aparência em 13/12/2026.

## Teste de movimento (13/12/2026)

Feito com `referencias/gerador/teste-lite.glb` (Meshy 6 Lite, sem pintura, CC BY 4.0, só para teste), fora do site. Resultado em `teste-movimento.png`; a cena está em `teste-cena.mjs`.

- Malha: 46.800 pontos, 93.596 triângulos, 1,7 MB sem compressão, uma pele contínua.
- Funcionou: virar e inclinar a cabeça, olhar, piscar, sorrir, abrir a boca, acenar e trazer a mão à frente.
- Braços vieram colados na jaqueta. O recorte resolveu. No plano pago, a opção A-Pose deve separá-los já na geração.
- Não testado: tocar violão, notebook, dedos, pintura, desempenho no site e em celular.

## Caminho escolhido: sem pagar (13/12/2026)

Eduardo preferiu não assinar. O modelo grátis (`teste-lite.glb`) foi pintado aqui, por código, seguindo os sulcos da escultura, com olhos, pálpebras e boca próprios. Cena em `pintura-cena.mjs`, resultado em `personagem-pintado.png`.

- Licença: CC BY 4.0. O site publicado precisa do crédito "Model created with Meshy – CC BY 4.0 License".
- Pelos termos do plano grátis, o modelo pertence ao Meshy e fica público; não há exclusividade.
- Aprovado e levado para `/personagem` em 13/12/2026, com violão, notebook e crédito. Falta medir em celular de verdade.
