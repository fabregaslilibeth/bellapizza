const CREAM = "#fff6e6";
const INK = "#24100a";

/** Card colour per pizza, taken from its main ingredient. The first ten match the landing page. */
export const PIZZA_COLORS: Record<number, { bg: string; ink: string }> = {
  21098: { bg: "#c4281a", ink: CREAM }, // chili
  16448: { bg: "#fbb829", ink: INK }, // melted cheddar
  16445: { bg: "#4a6b2a", ink: CREAM }, // basil
  20715: { bg: "#ffd45c", ink: INK }, // pineapple
  20957: { bg: "#d0361c", ink: CREAM }, // tomato sauce
  21101: { bg: "#f6dfb0", ink: INK }, // parmesan
  21102: { bg: "#6b2d16", ink: CREAM }, // smoky BBQ
  21564: { bg: "#f27f55", ink: INK }, // cooked prawn
  20984: { bg: "#86a03a", ink: INK }, // green pepper
  16441: { bg: "#ee8f2e", ink: INK }, // baked crust
  22191: { bg: "#ee8f2e", ink: INK }, // orange cheese sauce
  22192: { bg: "#c4281a", ink: CREAM }, // ham and tomato
  16438: { bg: "#ffd45c", ink: INK }, // sweet pepper
  16439: { bg: "#6b2d16", ink: CREAM }, // seared beef
  19607: { bg: "#f6dfb0", ink: INK }, // white cheese
  16443: { bg: "#fbb829", ink: INK }, // cheddar
  16447: { bg: "#d0361c", ink: CREAM }, // bacon
};
