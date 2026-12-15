import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { GameProps } from "./GameShell";

const loaders = {
  1: () => import("./LeaveHomeGame").then((m) => m.LeaveHomeGame),
  2: () => import("./CampusGame").then((m) => m.CampusGame),
  3: () => import("./DentalGame").then((m) => m.DentalGame),
  4: () => import("./ScheduleGame").then((m) => m.ScheduleGame),
  5: () => import("./DentalAIGame").then((m) => m.DentalAIGame),
  6: () => import("./PageClimbGame").then((m) => m.PageClimbGame),
};

export const levelGames: Record<number, ComponentType<GameProps>> = {
  1: dynamic(loaders[1], { ssr: false }),
  2: dynamic(loaders[2], { ssr: false }),
  3: dynamic(loaders[3], { ssr: false }),
  4: dynamic(loaders[4], { ssr: false }),
  5: dynamic(loaders[5], { ssr: false }),
  6: dynamic(loaders[6], { ssr: false }),
};

// Warm the chunk so the game appears instantly when the player scrolls.
export const preloadGame = (id: number) => {
  if (id in loaders) void loaders[id as keyof typeof loaders]();
};
