import { CelestialBody } from '@/types/physics';

export interface Challenge {
  id: string;
  title: string;
  goal: string;
  hint: string;
  fact: string;
  /** seconds the condition must hold (0 = instant) */
  hold: number;
  check: (bodies: CelestialBody[], ctx: { merges: number }) => boolean;
}

const speed = (b: CelestialBody) => Math.hypot(b.velocity.x, b.velocity.y);
const stars = (bs: CelestialBody[]) => bs.filter((b) => b.isStar).length;
const others = (bs: CelestialBody[]) => bs.filter((b) => !b.isStar).length;

export const CHALLENGES: Challenge[] = [
  {
    id: 'first-orbit', title: 'Första banan', goal: 'Håll en planet i omlopp runt en stjärna i 10 s',
    hint: 'Placera en stjärna, dra sedan en planet vinkelrätt mot stjärnan.',
    fact: 'Jorden färdas ca 30 km/s runt solen – den faller hela tiden men missar!', hold: 10,
    check: (b) => stars(b) >= 1 && others(b) >= 1,
  },
  {
    id: 'crash', title: 'Kollision!', goal: 'Få två objekt att krocka och smälta ihop',
    hint: 'Skjut en asteroid rakt mot en planet.',
    fact: 'Månen bildades troligen när en planet stor som Mars krockade med jorden.', hold: 0,
    check: (_b, c) => c.merges >= 1,
  },
  {
    id: 'speedster', title: 'Fartdåre', goal: 'Skjut iväg något med hastighet över 8',
    hint: 'Dra en lång linje innan du släpper.',
    fact: 'Flyktfart från jorden är 11,2 km/s – snabbare än så och du lämnar jorden för gott.', hold: 0,
    check: (b) => b.some((x) => speed(x) > 8),
  },
  {
    id: 'solar', title: 'Solsystembyggare', goal: '1 stjärna + 3 objekt i omlopp samtidigt i 8 s',
    hint: 'Lägg objekten på olika avstånd – de närmaste behöver mer fart.',
    fact: 'Keplers 3:e lag: ju längre bort en planet är, desto långsammare rör den sig.', hold: 8,
    check: (b) => stars(b) >= 1 && others(b) >= 3,
  },
  {
    id: 'binary', title: 'Dubbelsol', goal: 'Håll två stjärnor vid liv utan krock i 8 s',
    hint: 'Ge stjärnorna fart åt motsatta håll så de dansar runt varandra.',
    fact: 'Ungefär hälften av alla stjärnor som liknar solen har en partner.', hold: 8,
    check: (b) => stars(b) >= 2,
  },
  {
    id: 'chaos', title: 'Kaosmästare', goal: 'Ha 12 objekt i rymden samtidigt',
    hint: 'Klicka snabbt – eller ladda scenariot Kaos och lägg till fler.',
    fact: 'Trekropparsproblemet saknar generell lösning – kaos är naturens regel!', hold: 0,
    check: (b) => b.length >= 12,
  },
];
