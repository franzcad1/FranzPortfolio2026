import { makeSprite } from "./pixelArt";

export interface PackItem {
  id: string;
  name: string;
  kg: number;
  art: string[];
  memory: string;
  mom: string;
  left: string;
}

const playstation = makeSprite(16, 16, (d) => {
  d.rect(2, 6, 12, 7, "g"); d.rect(2, 6, 12, 1, "a"); d.rect(2, 12, 12, 1, "G");
  d.rect(5, 3, 6, 1, "a"); d.rect(4, 4, 8, 2, "a"); d.rect(6, 4, 4, 1, "g");
  d.px(11, 8, "r"); d.px(12, 8, "l"); d.px(11, 9, "b"); d.px(12, 9, "y");
  d.rect(3, 10, 2, 1, "d"); d.rect(6, 10, 2, 1, "d");
});

const laptop = makeSprite(16, 16, (d) => {
  d.rect(3, 2, 10, 8, "d"); d.rect(4, 3, 8, 6, "B");
  d.rect(5, 4, 4, 1, "t"); d.rect(5, 6, 6, 1, "l"); d.rect(6, 5, 3, 1, "y");
  d.rect(1, 10, 14, 3, "g"); d.rect(1, 13, 14, 1, "G"); d.rect(6, 11, 4, 1, "G");
});

const jacket = makeSprite(16, 16, (d) => {
  d.rect(5, 1, 6, 2, "O");
  d.rect(3, 3, 10, 11, "o"); d.rect(1, 4, 3, 8, "o"); d.rect(12, 4, 3, 8, "o");
  d.rect(11, 5, 2, 8, "O"); d.rect(1, 10, 3, 2, "O"); d.rect(12, 10, 3, 2, "O");
  d.rect(7, 3, 2, 11, "a"); d.rect(4, 4, 2, 1, "y"); d.rect(4, 10, 2, 1, "O");
});

const photo = makeSprite(16, 16, (d) => {
  d.rect(2, 2, 12, 12, "N"); d.rect(3, 3, 10, 10, "c");
  d.rect(4, 4, 8, 8, "b"); d.rect(4, 9, 8, 3, "l"); d.px(10, 5, "y");
  d.px(6, 7, "s"); d.px(9, 7, "s"); d.rect(6, 8, 1, 2, "r"); d.rect(9, 8, 1, 2, "B");
});

const mangoes = makeSprite(16, 16, (d) => {
  d.rect(3, 2, 10, 12, "c"); d.rect(3, 2, 10, 2, "n"); d.rect(4, 3, 8, 1, "N");
  d.rect(5, 6, 6, 6, "Y"); d.rect(6, 7, 4, 4, "y");
  d.px(7, 8, "o"); d.px(9, 9, "o"); d.px(8, 10, "o"); d.px(10, 7, "l");
});

const sneakers = makeSprite(16, 16, (d) => {
  d.rect(2, 4, 6, 8, "w"); d.rect(8, 7, 5, 5, "w"); d.rect(11, 8, 4, 4, "g"); d.rect(2, 12, 13, 2, "a");
  d.rect(2, 4, 6, 1, "G"); d.rect(8, 8, 3, 1, "b"); d.rect(8, 10, 3, 1, "b"); d.rect(4, 11, 8, 1, "r"); d.px(3, 5, "a");
});

const headphones = makeSprite(16, 16, (d) => {
  d.rect(5, 1, 6, 1, "G"); d.rect(4, 2, 8, 1, "G"); d.rect(3, 3, 1, 5, "G"); d.rect(12, 3, 1, 5, "G");
  d.rect(2, 8, 4, 6, "p"); d.rect(10, 8, 4, 6, "p"); d.rect(2, 8, 1, 6, "P"); d.rect(13, 8, 1, 6, "P");
  d.px(4, 9, "w"); d.px(11, 9, "w");
});

const journal = makeSprite(16, 16, (d) => {
  d.rect(3, 2, 10, 12, "T"); d.rect(3, 2, 2, 12, "B"); d.rect(10, 2, 1, 12, "y");
  d.rect(6, 5, 3, 3, "w"); d.px(7, 6, "k"); d.rect(13, 3, 1, 10, "w");
});

const riceCooker = makeSprite(16, 16, (d) => {
  d.rect(7, 1, 2, 2, "G");
  d.rect(3, 3, 10, 3, "a"); d.rect(3, 3, 10, 1, "w");
  d.rect(3, 6, 10, 8, "w"); d.rect(3, 10, 10, 1, "r");
  d.px(7, 12, "r"); d.px(8, 12, "y"); d.px(2, 8, "G"); d.px(13, 8, "G"); d.rect(4, 7, 1, 2, "a");
});

const textbooks = makeSprite(16, 16, (d) => {
  d.rect(2, 10, 12, 4, "B"); d.rect(3, 6, 11, 4, "r"); d.rect(2, 2, 12, 4, "l");
  d.rect(4, 11, 8, 1, "w"); d.rect(5, 7, 6, 1, "w"); d.rect(4, 3, 6, 1, "w");
  d.rect(13, 10, 1, 4, "a"); d.rect(2, 13, 12, 1, "d");
});

const clothes = makeSprite(16, 16, (d) => {
  d.rect(2, 9, 12, 5, "b"); d.rect(3, 5, 11, 4, "o"); d.rect(2, 2, 12, 3, "w");
  d.rect(2, 13, 12, 1, "B"); d.rect(3, 8, 11, 1, "O"); d.rect(2, 4, 12, 1, "a");
  d.rect(7, 2, 2, 12, "y");
});

const keepsake = makeSprite(16, 16, (d) => {
  d.rect(8, 1, 1, 4, "a");
  d.rect(4, 5, 8, 8, "y"); d.rect(11, 6, 1, 7, "Y"); d.rect(5, 12, 7, 1, "Y");
  d.px(5, 8, "r"); d.px(6, 8, "r"); d.px(9, 8, "r"); d.px(10, 8, "r");
  d.rect(5, 9, 6, 1, "r"); d.rect(6, 10, 4, 1, "r"); d.rect(7, 11, 2, 1, "r"); d.px(6, 6, "w");
});

export const PACK_ITEMS: PackItem[] = [
  { id: "playstation", name: "PlayStation", kg: 4.5, art: playstation, memory: "Where it all started.", mom: "You're taking the PlayStation? Of course you are.", left: "The PlayStation waits at home for your first visit." },
  { id: "laptop", name: "Laptop", kg: 2.5, art: laptop, memory: "Your ticket to building things.", mom: "Study hard. And call me when you land.", left: "No laptop. Hope the school has computers." },
  { id: "jacket", name: "Winter jacket", kg: 2.0, art: jacket, memory: "Nobody can really prepare you for a Canadian winter.", mom: "Take the jacket. I hear it gets very cold there.", left: "No jacket. You'll find out how cold it gets." },
  { id: "photo", name: "Family photo", kg: 0.3, art: photo, memory: "Home, in a small frame.", mom: "So you never forget home.", left: "The photo stays on the fridge." },
  { id: "mangoes", name: "Dried mangoes", kg: 1.5, art: mangoes, memory: "A taste of home for the first lonely week.", mom: "For when you miss home.", left: "No dried mangoes. Brutal." },
  { id: "sneakers", name: "Sneakers", kg: 1.5, art: sneakers, memory: "For long walks around a city that isn't yours yet.", mom: "For walking around your new city.", left: "You'll wear the other shoes." },
  { id: "headphones", name: "Headphones", kg: 0.4, art: headphones, memory: "The soundtrack for the flight, and every commute after.", mom: "For the long flight.", left: "A silent flight ahead." },
  { id: "journal", name: "Journal", kg: 0.5, art: journal, memory: "For plans, notes, and things worth remembering.", mom: "Write everything down.", left: "The journal stays blank." },
  { id: "ricecooker", name: "Rice cooker", kg: 3.5, art: riceCooker, memory: "Because rice is rice.", mom: "You can't live without rice!", left: "You'll learn to cook rice in a pot." },
  { id: "textbooks", name: "Textbooks", kg: 6.0, art: textbooks, memory: "Heavy, but they're the point of the trip.", mom: "Those are so heavy. Do you need all of them?", left: "You'll buy the textbooks there." },
  { id: "clothes", name: "A year of clothes", kg: 6.0, art: clothes, memory: "Folded by Mom, of course.", mom: "Pack enough for the whole year.", left: "You'll shop for clothes there." },
  { id: "keepsake", name: "Keepsake", kg: 0.1, art: keepsake, memory: "Something small from the people who waved goodbye.", mom: "Keep that close.", left: "The keepsake stays with family." },
];

export const packById = Object.fromEntries(PACK_ITEMS.map((i) => [i.id, i])) as Record<string, PackItem>;

export const MOM = makeSprite(16, 16, (d) => {
  d.rect(6, 0, 4, 2, "N"); d.rect(4, 2, 8, 4, "N"); d.rect(5, 4, 6, 6, "s");
  d.px(6, 6, "k"); d.px(9, 6, "k"); d.px(7, 8, "R"); d.px(8, 8, "R"); d.px(5, 8, "r"); d.px(10, 8, "r");
  d.rect(7, 10, 2, 1, "s");
  d.rect(3, 10, 10, 5, "r"); d.rect(2, 11, 2, 4, "s"); d.rect(12, 11, 2, 4, "s");
  d.rect(5, 12, 6, 1, "R");
});

// People waiting in the check-in queue.
export const TRAVELERS = [
  makeSprite(16, 16, (d) => {
    d.rect(4, 1, 8, 3, "T"); d.rect(8, 3, 6, 1, "B"); d.rect(5, 4, 6, 6, "s");
    d.px(6, 6, "k"); d.px(9, 6, "k"); d.px(7, 9, "k"); d.px(8, 9, "k");
    d.rect(3, 10, 10, 5, "o"); d.rect(2, 11, 2, 4, "o"); d.rect(12, 11, 2, 4, "o"); d.rect(5, 10, 6, 1, "O");
  }),
  makeSprite(16, 16, (d) => {
    d.rect(5, 0, 5, 2, "d"); d.rect(4, 2, 8, 3, "d"); d.rect(5, 4, 6, 6, "s");
    d.px(6, 6, "k"); d.px(9, 6, "k"); d.px(7, 9, "R"); d.px(8, 9, "R");
    d.rect(3, 10, 10, 5, "G"); d.rect(6, 10, 4, 2, "r"); d.rect(11, 12, 4, 3, "n");
  }),
  makeSprite(16, 16, (d) => {
    d.rect(3, 2, 10, 2, "c"); d.rect(5, 0, 6, 3, "c"); d.rect(5, 4, 6, 6, "s");
    d.px(6, 6, "k"); d.px(9, 6, "k"); d.rect(6, 8, 4, 1, "w"); d.px(7, 9, "R");
    d.rect(3, 10, 10, 5, "l"); d.rect(2, 11, 2, 4, "l"); d.rect(12, 11, 2, 4, "l"); d.rect(7, 10, 2, 5, "L");
  }),
];

export const AGENT = makeSprite(16, 16, (d) => {
  d.rect(4, 0, 8, 2, "B"); d.rect(3, 2, 10, 1, "d"); d.rect(4, 3, 8, 2, "d"); d.rect(5, 4, 6, 6, "s");
  d.px(6, 6, "k"); d.px(9, 6, "k"); d.px(7, 8, "R"); d.px(8, 8, "R");
  d.rect(7, 10, 2, 1, "s");
  d.rect(3, 10, 10, 5, "B"); d.rect(6, 10, 4, 2, "r"); d.rect(10, 12, 2, 1, "y");
  d.rect(2, 11, 2, 4, "B"); d.rect(12, 11, 2, 4, "B");
});
