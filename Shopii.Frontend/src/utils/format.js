import { translate } from "../services/localization/translator.js";

let activeLocale = "en-US";
let formatters = null;

export function setFormatLocale(code) {
  activeLocale = code === "ar" ? "ar-u-nu-latn" : "en-US";
  formatters = null;
}

function getFormatters() {
  if (!formatters) {
    formatters = {
      currency: new Intl.NumberFormat(activeLocale, {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
      }),
      shortDate: new Intl.DateTimeFormat(activeLocale, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      longDate: new Intl.DateTimeFormat(activeLocale, {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      clock: new Intl.DateTimeFormat(activeLocale, {
        hour: "numeric",
        minute: "2-digit",
      }),
    };
  }
  return formatters;
}

function missingValue() {
  return translate("common.emDash");
}

export function formatCurrency(value) {
  const number = Number(value);
  return getFormatters().currency.format(Number.isFinite(number) ? number : 0);
}

export function formatDate(value) {
  if (!value) return missingValue();
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? missingValue()
    : getFormatters().shortDate.format(date);
}

export function formatLongDate(value) {
  if (!value) return missingValue();
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? missingValue()
    : getFormatters().longDate.format(date);
}

export function formatTime(value) {
  if (!value) return missingValue();
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? missingValue()
    : getFormatters().clock.format(date);
}

export function formatOrderNumber(value) {
  if (!value) return missingValue();
  const compact = String(value).replaceAll("-", "").toUpperCase();
  return `#${compact.slice(0, 8)}`;
}

export function initialsFromEmail(email) {
  if (!email) return "S";
  return email.trim().charAt(0).toUpperCase();
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function safeInternalPath(value, fallback = "/") {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
