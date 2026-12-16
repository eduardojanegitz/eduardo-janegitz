/** A noite do site, pelo relógio de quem visita. */
const DUSK = 18;
const DAWN = 6;

export const isNight = (hour: number): boolean => hour >= DUSK || hour < DAWN;

/**
 * Roda antes da primeira pintura, para o site não piscar do dia para a noite.
 * `?hora=22` no endereço mostra a página em outra hora. Sem JavaScript, é sempre dia.
 */
export const HOUR_SCRIPT = `(()=>{const h=new URLSearchParams(location.search).get('hora'),n=h===null?new Date().getHours():Number(h);if(n>=${DUSK}||n<${DAWN})document.documentElement.dataset.noite=''})()`;

/** A página foi aberta à noite? */
export const atNight = (): boolean => 'noite' in document.documentElement.dataset;
