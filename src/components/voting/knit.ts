// Họa tiết len: mỗi ký tự trong sơ đồ là một mũi đan hình chữ V.
const W = 10;
const H = 8;
const YARN: Record<string, string> = {
  ".": "#8a1428",
  o: "#f8efdf",
  g: "#14503c",
  y: "#eeb33f",
};

function knitSvg(rows: string[], yarn = YARN): string {
  const paths: Record<string, string> = {};
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      const X = x * W;
      const Y = y * H;
      paths[c] =
        (paths[c] ?? "") +
        `M${X} ${Y}l5 4v8l-5-4zM${X + W} ${Y}l-5 4v8l5-4z`;
    })
  );
  const w = rows[0].length * W;
  const h = rows.length * H;
  const body = Object.entries(paths)
    .map(
      ([c, d]) =>
        `<path d="${d}" fill="${yarn[c]}" stroke="#000" stroke-opacity=".2" stroke-width=".9" stroke-linejoin="round"/>`
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}
const dataUri = (svg: string) =>
  `data:image/svg+xml,${encodeURIComponent(svg)}`;

const BAND = [
  "gggggggggggggggg",
  "ogogogogogogogog",
  "gggggggggggggggg",
  "................",
  ".......y........",
  ".......o........",
  "......ooo.......",
  ".....ooooo.....y",
  "y.....ooo.....yo",
  "oy...ooooo...yoo",
  "y...ooooooo...yo",
  ".....ooooo.....y",
  "....ooooooo.....",
  "...ooooooooo....",
  ".......y........",
  "................",
  "gggggggggggggggg",
  "gogogogogogogogo",
  "gggggggggggggggg",
];

const DIGITS: Record<string, string[]> = {
  0: [".ooo.", "o...o", "o...o", "o...o", "o...o", "o...o", ".ooo."],
  1: ["..o..", ".oo..", "..o..", "..o..", "..o..", "..o..", ".ooo."],
  2: [".ooo.", "o...o", "....o", "...o.", "..o..", ".o...", "ooooo"],
  3: [".ooo.", "o...o", "....o", "..oo.", "....o", "o...o", ".ooo."],
  4: ["...o.", "..oo.", ".o.o.", "o..o.", "ooooo", "...o.", "...o."],
  5: ["ooooo", "o....", "oooo.", "....o", "....o", "o...o", ".ooo."],
  6: [".ooo.", "o....", "o....", "oooo.", "o...o", "o...o", ".ooo."],
  7: ["ooooo", "....o", "...o.", "..o..", "..o..", "..o..", "..o.."],
  8: [".ooo.", "o...o", "o...o", ".ooo.", "o...o", "o...o", ".ooo."],
  9: [".ooo.", "o...o", "o...o", ".oooo", "....o", "....o", ".ooo."],
};

/** Dải len cây thông, dùng làm background-image. */
export const BAND_IMAGE = `url("${dataUri(knitSvg(BAND))}")`;

/** Mũi đan trong suốt phủ lên thanh kết quả. */
export const BAR_TEXTURE = `url("${dataUri(knitSvg(["a"], { a: "transparent" }))}")`;

/** Miếng vá len mang số thứ tự tiết mục, dùng làm src của ảnh. */
export function patchSrc(n: number): string {
  const chars = [...String(n)];
  const core = DIGITS["0"].map((_, r) => chars.map((c) => DIGITS[c][r]).join("."));
  const w = core[0].length + 4;
  const edge = Array.from({ length: w }, (_, i) => (i % 2 ? "." : "y")).join("");
  const blank = ".".repeat(w);
  const rows = [edge, blank, ...core.map((r) => `..${r}..`), blank, edge];
  return dataUri(knitSvg(rows, { ...YARN, ".": "#14503c" }));
}
