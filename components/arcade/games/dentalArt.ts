import { makeSprite } from "./pixelArt";

type D = Parameters<Parameters<typeof makeSprite>[2]>[0];
const diag = (d: D, x0: number, y0: number, len: number, ch: string, thick = 1) => {
  for (let i = 0; i < len; i++) for (let t = 0; t < thick; t++) d.px(x0 + i + t, y0 - i, ch);
};

export interface Instrument {
  id: string;
  name: string;
  blurb: string;
  art: string[];
}

// ── Tools for the bracket rebond ───────────────────────────────────────────

const retractor = makeSprite(16, 16, (d) => {
  d.rect(2, 4, 3, 8, "w"); d.rect(11, 4, 3, 8, "w"); d.rect(4, 10, 8, 2, "w");
  d.rect(1, 2, 3, 2, "w"); d.rect(12, 2, 3, 2, "w"); d.rect(2, 5, 1, 5, "a"); d.rect(12, 5, 1, 5, "a");
});

const prophy = makeSprite(16, 16, (d) => {
  d.rect(1, 9, 9, 3, "G"); d.rect(1, 9, 9, 1, "a");
  d.rect(9, 7, 4, 6, "a"); d.rect(10, 8, 2, 4, "G");
  d.rect(11, 11, 4, 4, "r"); d.rect(12, 12, 2, 2, "R");
});

const airWater = makeSprite(16, 16, (d) => {
  d.rect(2, 5, 8, 3, "g"); d.rect(2, 5, 8, 1, "a");
  d.rect(3, 8, 3, 6, "G");
  d.px(5, 4, "b"); d.px(7, 4, "r");
  d.rect(10, 6, 5, 2, "a"); d.px(15, 6, "w");
  d.px(14, 9, "t"); d.px(13, 11, "t"); d.px(15, 11, "t");
});

const etchant = makeSprite(16, 16, (d) => {
  d.rect(4, 6, 8, 4, "w"); d.rect(5, 7, 6, 2, "t");
  d.rect(2, 7, 2, 2, "G"); d.rect(1, 5, 1, 6, "G"); d.rect(4, 5, 1, 6, "a");
  d.rect(12, 7, 3, 2, "a");
});

const adhesive = makeSprite(16, 16, (d) => {
  diag(d, 2, 13, 9, "y", 2);
  d.rect(11, 2, 3, 3, "o"); d.rect(12, 1, 1, 1, "o");
});

const bracketTweezers = makeSprite(16, 16, (d) => {
  d.rect(2, 9, 7, 2, "a"); d.rect(2, 11, 7, 1, "G");
  d.rect(9, 8, 4, 1, "a"); d.rect(9, 12, 4, 1, "a");
  d.rect(12, 9, 1, 3, "a");
  d.rect(12, 7, 3, 3, "g"); d.rect(13, 8, 1, 1, "t");
});

const scaler = makeSprite(16, 16, (d) => {
  diag(d, 2, 13, 9, "o", 2);
  d.px(11, 4, "a"); d.px(12, 3, "a"); d.px(13, 3, "a"); d.px(13, 4, "a"); d.rect(12, 5, 1, 2, "a");
});

const curing = makeSprite(16, 16, (d) => {
  d.rect(2, 8, 9, 4, "p"); d.rect(2, 8, 9, 1, "P"); d.rect(4, 12, 3, 3, "P");
  d.rect(10, 5, 3, 4, "d"); d.rect(12, 3, 3, 3, "t"); d.px(13, 4, "w");
});

export const INSTRUMENTS: Instrument[] = [
  { id: "retractor", name: "Cheek retractor", blurb: "Holds the lips and cheeks back so the tooth stays visible and dry.", art: retractor },
  { id: "prophy", name: "Polishing handpiece", blurb: "Spins a soft rubber cup with polishing paste to clean the tooth surface.", art: prophy },
  { id: "airwater", name: "Air-water syringe", blurb: "Sprays water to rinse and air to dry. You'll reach for it more than once.", art: airWater },
  { id: "etchant", name: "Etchant gel", blurb: "Acid gel that roughens the enamel so the adhesive can grip.", art: etchant },
  { id: "adhesive", name: "Bonding adhesive brush", blurb: "Tiny brush that paints bonding adhesive onto the tooth and bracket.", art: adhesive },
  { id: "bracket", name: "Bracket tweezers", blurb: "Holds the bracket so it can be placed on the tooth precisely.", art: bracketTweezers },
  { id: "scaler", name: "Scaler", blurb: "Cleans away the excess adhesive around the bracket edges.", art: scaler },
  { id: "curing", name: "Curing light", blurb: "Blue light that hardens the adhesive so the bracket stays put.", art: curing },
];

export const byId = Object.fromEntries(INSTRUMENTS.map((i) => [i.id, i])) as Record<string, Instrument>;

export type StepKind = "retract" | "polish" | "rinse" | "etch" | "adhesive" | "bracket" | "scaler" | "cure";

export interface Step {
  card: string;
  tool: string;
  kind: StepKind;
  line: string;
}

// Nine steps, eight tools: the air-water syringe is used twice.
export const STEPS: Step[] = [
  { card: "Keep the area open and dry", tool: "retractor", kind: "retract", line: "Let's get his cheek out of the way so I can see." },
  { card: "Polish the tooth surface", tool: "prophy", kind: "polish", line: "Polish the tooth where the bracket came off." },
  { card: "Rinse and dry", tool: "airwater", kind: "rinse", line: "Rinse and dry that tooth for me." },
  { card: "Etch the enamel", tool: "etchant", kind: "etch", line: "Etch the enamel." },
  { card: "Rinse the etchant off", tool: "airwater", kind: "rinse", line: "Etch is on. Rinse it off when the gauge says it's ready." },
  { card: "Apply bonding adhesive", tool: "adhesive", kind: "adhesive", line: "Now the bonding adhesive." },
  { card: "Place the bracket", tool: "bracket", kind: "bracket", line: "Bracket, please." },
  { card: "Remove the excess", tool: "scaler", kind: "scaler", line: "Clear the extra adhesive around the edges." },
  { card: "Cure it", tool: "curing", kind: "cure", line: "Cure it. Hold the light steady." },
];

export const ETCH_STEP = 4;

export const HYGIENIST = makeSprite(16, 16, (d) => {
  d.rect(4, 1, 8, 3, "p"); d.rect(4, 4, 8, 8, "s"); d.rect(4, 8, 8, 4, "B");
  d.rect(5, 6, 2, 1, "k"); d.rect(9, 6, 2, 1, "k"); d.rect(4, 5, 8, 1, "a");
  d.rect(2, 12, 12, 3, "p");
});

export const GLOVE = makeSprite(16, 16, (d) => {
  d.rect(5, 3, 6, 9, "w"); d.rect(5, 1, 1, 3, "w"); d.rect(7, 1, 1, 3, "w"); d.rect(9, 1, 1, 3, "w");
  d.rect(3, 7, 2, 3, "w"); d.rect(4, 12, 8, 3, "p");
});
