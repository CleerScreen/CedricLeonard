// Logos der Hochschulen und Unternehmen. Dateien in public/logos: <key>.png (Farbe) und <key>-mono.png (weiß, für Ruhezustand).
// Quellen: Wikimedia Commons / Wikipedia (Uni Hamburg, Beiersdorf, Stäubli, BNU) und offizielle Websites (HAW, HSU, Fraunhofer IAPT, Hanseatic Consulting).
export type LogoKey = 'uhh' | 'haw' | 'hsu' | 'bnu' | 'stb' | 'bdf' | 'fhg' | 'hc';
export const logos: Record<LogoKey, { name: string; ratio: number; scale?: number }> = {
  uhh: { name: 'Universität Hamburg', ratio: 605 / 160 },
  haw: { name: 'HAW Hamburg', ratio: 620 / 160 },
  hsu: { name: 'Helmut-Schmidt-Universität', ratio: 222 / 160, scale: 1.35 },
  bnu: { name: 'Beijing Normal University', ratio: 716 / 160, scale: 1.15 },
  stb: { name: 'Stäubli', ratio: 612 / 160, scale: 0.85 },
  bdf: { name: 'Beiersdorf', ratio: 985 / 160, scale: 0.7 },
  fhg: { name: 'Fraunhofer IAPT', ratio: 607 / 160 },
  hc: { name: 'Hanseatic Consulting', ratio: 396 / 120, scale: 1.1 },
};
