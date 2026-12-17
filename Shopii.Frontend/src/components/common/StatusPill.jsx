import { ORDER_STATUS_TONES } from "../../content/site.js";

export function StatusPill({ statusId, title, tone }) {
  const label = title || "Unknown";
  const resolvedTone = tone || ORDER_STATUS_TONES[statusId] || "pending";

  return (
    <span className={`status status--${resolvedTone}`}>
      <span className="status__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
