/** What the page tells the 3D scene. Plain values, read once per frame. */
export const bus = {
  layers: 0, // 0..1 progress through "One network, three layers"
  pick: 0, // the product that is open
  hover: -1,
  area: null as boolean[] | null, // products in the chosen area, or null for all
  share: 300, // validators sharing the year's rewards
  draws: [] as number[][], // draws waiting to be shown: which waiting validators were picked
};
export const SEATS = 100, PER_HOUR = 25, WAITING = 140;
