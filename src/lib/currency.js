export function roundCurrency(value) {
  const amount = Number(value || 0);

  if (!Number.isFinite(amount)) {
    return 0;
  }

  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function getRemainingSplitAmount(split) {
  return roundCurrency(
    Number(split?.amount || 0) - Number(split?.settled_amount || 0)
  );
}

export function sumCurrency(values) {
  return roundCurrency(
    values.reduce((sum, value) => sum + roundCurrency(value), 0)
  );
}
