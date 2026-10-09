

export function Icon({
  name,
  size = 19,
  stroke = 1.8,
}) {
  const paths = {
    search:
      "m21 21-4.3-4.3M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z",

    heart:
      "M20.8 8.9c0 5.1-8.8 10.4-8.8 10.4S3.2 14 3.2 8.9A4.9 4.9 0 0 1 12 6.5a4.9 4.9 0 0 1 8.8 2.4Z",

    cart:
      "M3 4h2l2 11h9l3-8H6m3 13h.01M17 20h.01",

    user:
      "M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",

    menu:
      "M4 6h16M4 12h16M4 18h16",

    plus:
      "M12 5v14M5 12h14",

    minus:
      "M5 12h14",

    trash:
      "M5 7h14M10 11v6M14 11v6M9 7l1-3h4l1 3m3 0-1 14H7L6 7",

    check:
      "m5 12 4 4L19 6",
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.check} />
    </svg>
  );
}

export function Money({ value, strike = false }) {
  if (value === undefined || value === null) {
    return null;
  }

  return (
    <span
      className={
        strike
          ? "text-neutral-400 line-through"
          : "font-semibold text-neutral-950"
      }
    >
      Rs.{Number(value).toLocaleString()}
    </span>
  );
}

export function Rating({ value, reviews }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
      <span className="text-amber-500">
        ★
      </span>

      <b className="text-neutral-700">
        {value ?? 0}
      </b>

      ({reviews ?? 0})
    </span>
  );
}