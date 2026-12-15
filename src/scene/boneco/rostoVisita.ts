import { Color, MeshPhysicalMaterial, type Texture } from 'three';

/** Rosto da visita. Contorno dos olhos, íris e boca foram medidos no modelo dela. */
export interface VisitFace {
  uOlhar: { value: [number, number] };
  /** 1 aberto, 0 fechado. */
  uAbre: { value: number };
  uSorriso: { value: number };
  /** Bico do beijo. */
  uBeijo: { value: number };
}

export const createVisitFace = (): VisitFace => ({
  uOlhar: { value: [0, 0] },
  uAbre: { value: 1 },
  uSorriso: { value: 0 },
  uBeijo: { value: 0 },
});

const VERTEX = /* glsl */ `
uniform float uSorriso, uBeijo;
varying vec3 vModelo;
`;
const SHAPE = /* glsl */ `
vModelo = transformed;
if (transformed.z > .15 && transformed.y < .54 && transformed.y > .34) {
  float q = abs(transformed.x), y = transformed.y;
  float lado = sign(transformed.x);
  vec2 canto = vec2((q - .07) / .035, (y - .43) / .03);
  vec2 maca = vec2((q - .11) / .05, (y - .49) / .045);
  float c = exp(-dot(canto, canto)), m = exp(-dot(maca, maca));
  transformed += uSorriso * vec3(lado * c * .007, c * .009 + m * .006, m * .009);
  // Bico: os cantos se juntam e os lábios vão para a frente.
  vec2 boca = vec2(q / .075, (y - .416) / .036);
  float perto = exp(-dot(boca, boca) * 1.1);
  transformed.x -= uBeijo * transformed.x * .5 * exp(-pow(length(boca), 4.) * .35);
  transformed.z += uBeijo * perto * .03;
}
`;

const FRAGMENT = /* glsl */ `
uniform vec2 uOlhar;
uniform float uAbre;
varying vec3 vModelo;
float gOlho, gMolhado;
const float CIMA[9] = float[9](.5465, .5765, .5845, .5885, .591, .592, .5885, .582, .5705);
const float BAIXO[9] = float[9](.5455, .5462, .5438, .541, .5415, .5452, .549, .5545, .568);
float curva(float a, float b, float c, float d, float t) {
  return b + .5 * t * (c - a + t * (2. * a - 5. * b + 4. * c - d + t * (3. * (b - c) + d - a)));
}
vec2 fenda(float q) {
  float s = clamp((q - .046) / .096, 0., .9999) * 8.;
  int i = int(s);
  float t = fract(s);
  int a = max(i - 1, 0), d = min(i + 2, 8);
  return vec2(
    curva(BAIXO[a], BAIXO[i], BAIXO[i + 1], BAIXO[d], t),
    curva(CIMA[a], CIMA[i], CIMA[i + 1], CIMA[d], t));
}
vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b) / 255., vec3(2.2)); }
`;
const PAINT = /* glsl */ `
gOlho = 0.;
gMolhado = 0.;
float q = abs(vModelo.x);
if (vModelo.z > .15 && q > .04 && q < .15 && vModelo.y > .53 && vModelo.y < .61) {
  vec2 f = fenda(q);
  float e = fwidth(vModelo.y) * .8 + .0003;
  float dentro = smoothstep(-e, e, vModelo.y - f.x) * smoothstep(-e, e, f.y - vModelo.y)
    * step(.046, q) * step(q, .142);
  vec2 p = vec2(vModelo.x - sign(vModelo.x) * .0885, vModelo.y - .5693);
  vec2 iris = p - uOlhar;
  float r = length(iris);
  vec3 olho = srgb(236., 230., 230.) * mix(.6, 1., smoothstep(.0, .012, f.y - vModelo.y));
  vec3 cor = mix(srgb(52., 18., 8.), srgb(138., 88., 28.), smoothstep(.014, -.022, iris.y));
  cor *= mix(1., .3, smoothstep(.0225, .0275, r));
  cor = mix(srgb(6., 4., 4.), cor, smoothstep(.0158, .0172, r));
  olho = mix(olho, cor, smoothstep(.0284, .0272, r));
  olho = mix(olho, vec3(1.), smoothstep(.0062, .0052, length(p - uOlhar * .45 - vec2(-.0085, .0105))));
  diffuseColor.rgb = mix(diffuseColor.rgb, olho, dentro);
  // Ao fechar, o delineado desce com a pálpebra e encontra a linha de baixo.
  float alto = f.y + .0125;
  float linha = mix(mix(f.x, f.y, .16) + .002, f.y + .005, uAbre);
  float fechando = smoothstep(.98, .86, uAbre);
  float faixa = smoothstep(.041, .047, q) * smoothstep(.146, .14, q)
    * smoothstep(f.x - .004, f.x, vModelo.y) * smoothstep(alto + .004, alto - .001, vModelo.y);
  float palpebra = smoothstep(-e, e, vModelo.y - linha);
  // Fechado de vez, o que sobra de olho abaixo da linha também vira pele.
  float resto = dentro * (1. - palpebra) * smoothstep(.3, .1, uAbre);
  float grosso = mix(.0022, .0052, smoothstep(.046, .12, q));
  float cilio = smoothstep(grosso + .0012, grosso - .0004, abs(vModelo.y - linha));
  vec3 pele = mix(srgb(240., 163., 122.), srgb(222., 142., 104.), smoothstep(.0, .03, vModelo.y - linha));
  diffuseColor.rgb = mix(diffuseColor.rgb, pele, max(faixa * palpebra, resto) * fechando);
  diffuseColor.rgb = mix(diffuseColor.rgb, srgb(14., 9., 9.), faixa * cilio * fechando);
  gOlho = dentro;
  gMolhado = dentro * (1. - max(palpebra, resto) * fechando);
}
// O vestido é quase preto: um tom acima deixa a luz mostrar as dobras e apaga os pontinhos.
if (vModelo.y < .27 && max(diffuseColor.r, diffuseColor.g) < .02) diffuseColor.rgb = srgb(26., 25., 30.);
`;

/** Material da visita: textura do modelo, com olhos e pálpebras redesenhados. */
export function visitMaterial(
  map: Texture,
  normalMap: Texture,
  face: VisitFace,
): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    map,
    normalMap,
    roughness: 0.6,
    sheen: 0.2,
    sheenColor: new Color('#ffb59a'),
    sheenRoughness: 0.5,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, face);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${SHAPE}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${PAINT}`)
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor = mix(roughness, .12, gMolhado);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, normalize(vNormal), gOlho));',
      );
  };
  // Sem a chave, o three reaproveita o programa do boneco, que usa o mesmo tipo de material.
  material.customProgramCacheKey = () => 'visita';
  return material;
}
