const THAI_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

/**
 * The API returns MariaDB DATETIME fields as ISO strings.  Those fields are
 * already Thailand wall-clock times, even when the serialized string ends in
 * `Z`, so parsing them with `new Date()` would add a second timezone
 * conversion.  Read the calendar/time components directly instead.
 */
export function parseDatabaseDateTime(value) {
  if (typeof value !== "string") return null;

  const match = value.trim().match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?(?:Z|[+-]\d{2}:?\d{2})?$/,
  );

  if (!match) return null;

  const [, yearText, monthText, dayText, hourText = "00", minuteText = "00", secondText = "00"] = match;
  const parts = {
    year: Number(yearText),
    month: Number(monthText),
    day: Number(dayText),
    hour: Number(hourText),
    minute: Number(minuteText),
    second: Number(secondText),
  };
  const validationDate = new Date(Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  ));

  if (
    validationDate.getUTCFullYear() !== parts.year
    || validationDate.getUTCMonth() !== parts.month - 1
    || validationDate.getUTCDate() !== parts.day
    || validationDate.getUTCHours() !== parts.hour
    || validationDate.getUTCMinutes() !== parts.minute
    || validationDate.getUTCSeconds() !== parts.second
  ) {
    return null;
  }

  return parts;
}

function databasePartsAsUtcDate(parts) {
  return new Date(Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  ));
}

/** Formats a database DATETIME as readable Thai date/time without shifting it. */
export function formatThaiDateTime(value) {
  const parts = parseDatabaseDateTime(value);
  if (!parts) return "-";

  const day = String(parts.day).padStart(2, "0");
  const hours = String(parts.hour).padStart(2, "0");
  const minutes = String(parts.minute).padStart(2, "0");


  return `${day} ${THAI_MONTHS[parts.month - 1]} ${parts.year} ${hours}:${minutes}`;
}

/** Formats a database DATETIME with Thai locale while preserving its stored time. */
export function formatDatabaseDateTime(value) {
  const parts = parseDatabaseDateTime(value);
  if (!parts) return "-";

  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(databasePartsAsUtcDate(parts));
}

function thailandDateParts(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return Object.fromEntries(
    parts
      .filter(({ type }) => type !== "literal")
      .map(({ type, value: partValue }) => [type, Number(partValue)]),
  );
}

/** Returns whether a database DATETIME falls on today's Thailand calendar date. */
export function isDatabaseDateToday(value, now = new Date()) {
  const databaseDate = parseDatabaseDateTime(value);
  if (!databaseDate) return false;

  const today = thailandDateParts(now);

  return databaseDate.year === today.year
    && databaseDate.month === today.month
    && databaseDate.day === today.day;
}
