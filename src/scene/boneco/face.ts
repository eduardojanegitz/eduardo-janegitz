import { Color, MeshPhysicalMaterial, type Texture } from 'three';

/**
 * Rosto vivo sobre o modelo pronto. As medidas abaixo saíram do próprio modelo:
 * contorno dos olhos, centro da íris e a linha entre os lábios.
 */
export interface Face {
  uOlhar: { value: [number, number] };
  /** 1 aberto, 0 fechado. */
  uAbre: { value: number };
  /** Quanto o riso sobe a pálpebra de baixo. */
  uRiso: { value: number };
  uSorriso: { value: number };
  uFala: { value: number };
  uSusto: { value: number };
  /** A boca estreita e redonda do bocejo. */
  uBocejo: { value: number };
  /** Bochechas coradas. */
  uCorado: { value: number };
}

export const createFace = (): Face => ({
  uOlhar: { value: [0, 0] },
  uAbre: { value: 1 },
  uRiso: { value: 0 },
  uSorriso: { value: 0 },
  uFala: { value: 0 },
  uSusto: { value: 0 },
  uBocejo: { value: 0 },
  uCorado: { value: 0 },
});

const VERTEX = /* glsl */ `
attribute vec4 marca;
uniform float uSorriso, uFala, uSusto, uBocejo;
varying vec3 vModelo;
varying float vCabelo, vLabio;
`;
const SHAPE = /* glsl */ `
vModelo = transformed;
vCabelo = marca.w;
vLabio = 0.;
if (transformed.z > .1 && transformed.y < .62) {
  float q = abs(transformed.x), y = transformed.y;
  float lado = sign(transformed.x);
  float meia = clamp(1. - (q * q) / (.106 * .106), 0., 1.);
  float labios = .218 + .031 * (q / .112) * (q / .112);
  // Fala: tudo abaixo da linha dos lábios desce com o queixo.
  vLabio = smoothstep(.0035, -.0035, y - labios);
  float queixo = smoothstep(labios + .0035, labios - .0035, y) * exp(-pow(q / .13, 4.));
  transformed.y -= uFala * mix(.03, .042, sqrt(meia)) * queixo
    * mix(.35, 1., mix(meia, pow(meia, .35), uBocejo));
  // Sorriso: cantos sobem e abrem, bochechas enchem.
  vec2 canto = vec2((q - .115) / .05, (y - .245) / .04);
  vec2 maca = vec2((q - .15) / .06, (y - .33) / .05);
  float c = exp(-dot(canto, canto)), m = exp(-dot(maca, maca));
  transformed += uSorriso * vec3(lado * c * .01, c * .012 + m * .008, m * .012);
  // Bocejo: os cantos vêm para o meio e descem, e a boca fica redonda.
  vec2 boca = vec2(q / .15, (y - .215) / .07);
  float b = uBocejo * exp(-pow(dot(boca, boca), 2.));
  transformed.x *= 1. - .42 * b;
  transformed.y += b * ((1. - vLabio) * .012 - .034 * (q / .112) * (q / .112));
  // Sobrancelha: ponta de dentro mais alta, para o rosto ficar amigável; no susto sobe inteira.
  vec2 dentro = vec2((q - .065) / .045, (y - .5) / .032);
  vec2 toda = vec2((q - .12) / .1, (y - .52) / .04);
  transformed.y += exp(-dot(dentro, dentro)) * .019 + uSusto * exp(-dot(toda, toda)) * .022;
}
`;

const FRAGMENT = /* glsl */ `
uniform vec2 uOlhar;
uniform float uAbre, uRiso, uFala, uCorado, uBocejo;
varying vec3 vModelo;
varying float vCabelo, vLabio;
float gOlho, gMolhado, gBoca;
const float CIMA[9] = float[9](.424, .456, .470, .4758, .4756, .4712, .464, .4535, .435);
const float BAIXO[9] = float[9](.405, .3985, .3925, .389, .388, .3895, .396, .409, .434);
float curva(float a, float b, float c, float d, float t) {
  return b + .5 * t * (c - a + t * (2. * a - 5. * b + 4. * c - d + t * (3. * (b - c) + d - a)));
}
vec2 fenda(float q) {
  float s = clamp((q - .056) / .142, 0., .9999) * 8.;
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
gBoca = 0.;
// Pontinhos claros da textura nas emendas do cabelo.
diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb, srgb(44., 35., 33.)), step(.5, vCabelo));
diffuseColor.rgb += vCabelo * srgb(34., 26., 25.);
float q = abs(vModelo.x);
if (vModelo.z > .02 && uCorado > 0.) {
  vec2 bochecha = vec2((q - .165) / .06, (vModelo.y - .325) / .045);
  diffuseColor.rgb = mix(diffuseColor.rgb, srgb(236., 92., 84.), exp(-dot(bochecha, bochecha)) * uCorado * .55);
}
if (vModelo.z > .12 && q > .05 && q < .215 && vModelo.y > .37 && vModelo.y < .5) {
  vec2 f = fenda(q);
  float e = fwidth(vModelo.y) * .8 + .0004;
  float dentro = smoothstep(-e, e, vModelo.y - f.x) * smoothstep(-e, e, f.y - vModelo.y)
    * step(.056, q) * step(q, .198);
  vec2 p = vec2(vModelo.x - sign(vModelo.x) * .1135, vModelo.y - .435);
  vec2 iris = p - uOlhar;
  float r = length(iris);
  vec3 olho = srgb(238., 234., 232.) * mix(.62, 1., smoothstep(.0, .016, f.y - vModelo.y));
  vec3 cor = mix(srgb(70., 34., 12.), srgb(128., 70., 24.), smoothstep(.02, -.04, iris.y));
  cor *= mix(1., .35, smoothstep(.036, .047, r));
  cor = mix(srgb(8., 5., 5.), cor, smoothstep(.0265, .0285, r));
  olho = mix(olho, cor, smoothstep(.0482, .0465, r));
  // O brilho é da luz: quase não acompanha o olho.
  olho = mix(olho, vec3(1.), smoothstep(.0108, .0092, length(p - uOlhar * .45 - vec2(-.0165, .016))));
  // Pálpebras: a de cima desce, a de baixo sobe no riso.
  float alto = f.y + .011;
  float linha = mix(f.x + .001 + (f.y - f.x) * uRiso * .42, alto, uAbre);
  float base = mix(f.x, f.y, uRiso * .42);
  vec3 pele = srgb(238., 160., 130.);
  float palpebra = smoothstep(-e, e, vModelo.y - linha);
  float cilio = smoothstep(.0052, .0038, abs(vModelo.y - linha));
  float faixa = smoothstep(.05, .06, q) * smoothstep(.212, .2, q)
    * smoothstep(f.x - .004, f.x + .001, vModelo.y) * smoothstep(alto + .004, alto - .001, vModelo.y);
  float fechando = smoothstep(.98, .9, uAbre);
  diffuseColor.rgb = mix(diffuseColor.rgb, olho, dentro);
  diffuseColor.rgb = mix(diffuseColor.rgb, pele, dentro * smoothstep(e, -e, vModelo.y - base) * step(.02, uRiso));
  diffuseColor.rgb = mix(diffuseColor.rgb, pele, faixa * palpebra * fechando);
  diffuseColor.rgb = mix(diffuseColor.rgb, srgb(24., 14., 12.), faixa * cilio * fechando);
  gOlho = dentro;
  gMolhado = dentro * (1. - palpebra * fechando);
}
// Dentro da boca: só existe no trecho que estica entre os lábios.
float linhaBoca = .218 + .031 * (q / .112) * (q / .112);
if (uFala > .02 && vLabio > .03 && vLabio < .97 && q < .106 && vModelo.z > .12 && abs(vModelo.y - linhaBoca) < .012) {
  float borda = smoothstep(.03, .16, vLabio) * smoothstep(.97, .84, vLabio) * smoothstep(.0, .12, uFala);
  vec3 boca = mix(srgb(74., 20., 24.), srgb(196., 84., 84.), smoothstep(.6, .78, vLabio) * smoothstep(.07, .03, q) * (1. - uBocejo));
  boca = mix(boca, srgb(250., 247., 242.), smoothstep(.5, .44, vLabio) * smoothstep(.092, .084, q) * (1. - smoothstep(.1, .5, uBocejo)));
  diffuseColor.rgb = mix(diffuseColor.rgb, boca, borda);
  gBoca = borda * uBocejo;
}
`;

/** Material do boneco: textura do modelo, com olhos, pálpebras e boca redesenhados. */
export function bodyMaterial(map: Texture, normalMap: Texture, face: Face): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    map,
    normalMap,
    roughness: 0.62,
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
        'float roughnessFactor = mix(mix(roughness, .42, vCabelo), .12, gMolhado);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, normalize(vNormal), max(gOlho, gBoca)));',
      );
  };
  material.customProgramCacheKey = () => 'boneco';
  return material;
}
