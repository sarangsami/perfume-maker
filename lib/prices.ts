const dirhams = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "AED",
});

export function formatAED(fils: number) {
  return dirhams.format(fils / 100);
}

// Keep existing JSON and Blob prices in whole rials to preserve precision.
export function toToman(rials: number) {
  return rials / 10;
}

export function toRials(toman: number) {
  return Math.round(toman * 10);
}
