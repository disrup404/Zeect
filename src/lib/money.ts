export const formatNaira = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(kobo / 100);

export const nairaToKobo = (naira: number) => {
  if (!Number.isFinite(naira) || naira < 0) throw new Error("Invalid monetary amount");
  return Math.round(naira * 100);
};
