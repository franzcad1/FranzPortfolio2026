import { makeSprite } from "./pixelArt";

export interface Patient {
  id: string;
  name: string;
  note: string;
  // Index of the only time that works for them.
  slot: number;
  art: string[];
  happy: string;
  // What they say when you book them into each slot (empty for the right one).
  wrong: string[];
}

export const SLOT_LABELS = ["9:00 AM", "11:00 AM", "1:00 PM", "4:00 PM"];

const maria = makeSprite(16, 16, (d) => {
  d.rect(4, 1, 8, 4, "N"); d.rect(3, 3, 2, 6, "N");
  d.rect(5, 4, 6, 6, "s"); d.px(6, 6, "k"); d.px(9, 6, "k"); d.px(7, 9, "R"); d.px(8, 9, "R");
  d.rect(9, 7, 2, 3, "r"); d.rect(11, 8, 2, 3, "s");
  d.rect(3, 10, 10, 5, "y"); d.rect(2, 11, 2, 4, "y"); d.rect(12, 10, 2, 2, "y");
  d.rect(5, 12, 6, 1, "Y");
});

const devon = makeSprite(16, 16, (d) => {
  d.rect(5, 1, 6, 3, "d"); d.rect(5, 3, 6, 7, "s");
  d.px(6, 6, "k"); d.px(9, 6, "k"); d.px(6, 7, "P"); d.px(9, 7, "P"); d.px(7, 9, "k"); d.px(8, 9, "k");
  d.rect(3, 10, 10, 5, "T"); d.rect(2, 11, 2, 4, "T"); d.rect(12, 11, 2, 4, "T");
  d.px(6, 10, "G"); d.px(9, 10, "G"); d.px(7, 11, "G"); d.px(8, 11, "G"); d.px(11, 12, "w");
});

const priya = makeSprite(16, 16, (d) => {
  d.rect(4, 1, 8, 4, "d"); d.rect(3, 3, 2, 8, "d"); d.rect(11, 3, 2, 8, "d");
  d.rect(5, 4, 6, 6, "s"); d.px(6, 6, "k"); d.px(9, 6, "k"); d.px(7, 9, "R"); d.px(8, 9, "R");
  d.rect(4, 10, 8, 5, "p"); d.rect(5, 10, 6, 1, "P");
  d.rect(11, 11, 4, 4, "o"); d.px(12, 10, "Y"); d.px(13, 10, "Y"); d.px(12, 12, "y");
});

const lucas = makeSprite(16, 16, (d) => {
  d.rect(4, 2, 8, 2, "r"); d.rect(8, 4, 5, 1, "R"); d.rect(4, 4, 2, 2, "N");
  d.rect(5, 5, 6, 5, "s"); d.px(6, 7, "k"); d.px(9, 7, "k"); d.px(7, 9, "R"); d.px(8, 9, "R");
  d.rect(4, 10, 8, 5, "l"); d.rect(5, 10, 6, 1, "L");
  d.rect(2, 9, 3, 6, "b"); d.rect(2, 9, 3, 1, "B");
});

export const PATIENTS: Patient[] = [
  {
    id: "maria", name: "Maria", note: "Toothache since last night. Needs the first slot.", slot: 0, art: maria,
    happy: "Oh thank you. First in the chair!",
    wrong: ["", "11? My tooth is killing me NOW!", "1 PM?! I haven't chewed since last night.", "4 PM? I'll be a ghost by then."],
  },
  {
    id: "devon", name: "Devon", note: "Night-shift nurse. Can only do late morning.", slot: 1, art: devon,
    happy: "Late morning is perfect. Then I nap.",
    wrong: ["9 AM? I just got off shift. I'm asleep standing up.", "", "1 PM is my nap. Please. I need my nap.", "4 PM? I'm back at work by then."],
  },
  {
    id: "priya", name: "Priya", note: "Only free on her lunch break.", slot: 2, art: priya,
    happy: "Lunch hour. Perfect, I'll bring a sandwich.",
    wrong: ["I'm at work at 9! Only lunch works.", "11 is my big meeting. Lunch, please.", "", "4 PM? Back in meetings."],
  },
  {
    id: "lucas", name: "Lucas", note: "Grade 6. Comes after school.", slot: 3, art: lucas,
    happy: "After school! Do I get a sticker?",
    wrong: ["9 AM? I have school!", "School's still on at 11!", "Still at school at 1. Ask my mom!", ""],
  },
];

export const patientById = Object.fromEntries(PATIENTS.map((p) => [p.id, p])) as Record<string, Patient>;

// A waitlisted patient who takes a cancelled slot in Level 5.
export const SAM = makeSprite(16, 16, (d) => {
  d.rect(4, 1, 8, 3, "t"); d.rect(4, 3, 8, 1, "T"); d.rect(7, 0, 2, 1, "t");
  d.rect(5, 4, 6, 6, "s"); d.px(6, 6, "k"); d.px(9, 6, "k"); d.px(7, 9, "R"); d.px(8, 9, "R");
  d.rect(3, 10, 10, 5, "P"); d.rect(2, 11, 2, 4, "P"); d.rect(12, 11, 2, 4, "P"); d.rect(6, 10, 4, 1, "p");
});
