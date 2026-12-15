import { PALETTE } from "./pixelArt";

interface Props {
  rows: string[];
  // Pixel size in CSS px. Omit to fill the parent box.
  scale?: number;
  style?: React.CSSProperties;
}

export function PixelSprite({ rows, scale, style }: Props) {
  const h = rows.length;
  const w = rows[0].length;
  const rects: React.ReactNode[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      const ch = row[x];
      if (ch === ".") {
        x++;
        continue;
      }
      let end = x;
      while (end < w && row[end] === ch) end++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x} height={1} fill={PALETTE[ch]} />);
      x = end;
    }
  });
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={scale ? w * scale : "100%"}
      height={scale ? h * scale : "100%"}
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: "block", ...style }}
    >
      {rects}
    </svg>
  );
}
