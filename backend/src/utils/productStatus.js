const millisecondsPerDay = 1000 * 60 * 60 * 24;

function parseLocalDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function todayAtMidnight() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

export function normalizeThreshold(value, fallback) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback;
  }

  return Math.min(Math.floor(parsed), 365);
}

export function getDaysUntilExpiration(expirationDate) {
  const expiration = parseLocalDate(expirationDate);
  const today = todayAtMidnight();

  return Math.ceil((expiration.getTime() - today.getTime()) / millisecondsPerDay);
}

export function getExpirationStatus(expirationDate, thresholdDays) {
  const daysUntilExpiration = getDaysUntilExpiration(expirationDate);

  if (daysUntilExpiration < 0) {
    return "expired";
  }

  if (daysUntilExpiration <= thresholdDays) {
    return "warning";
  }

  return "valid";
}

export function enrichProduct(product, thresholdDays) {
  const daysUntilExpiration = getDaysUntilExpiration(product.expirationDate);

  return {
    ...product,
    daysUntilExpiration,
    status: getExpirationStatus(product.expirationDate, thresholdDays)
  };
}
