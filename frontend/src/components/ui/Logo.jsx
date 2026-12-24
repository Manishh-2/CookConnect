export default function Logo({ subtitle = "RECIPE COMMUNITY", size = "md" }) {
  const iconSize = size === "lg" ? "size-10" : size === "sm" ? "size-8" : "size-9";
  const titleSize =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
        ? "text-lg"
        : "text-xl";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/favicon.svg"
        alt=""
        aria-hidden="true"
        className={`${iconSize} shrink-0 rounded-xl shadow-xs`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight text-[#1a1c1f] ${titleSize}`}
        >
          Cook<span className="text-brand-600">Connect</span>
        </span>
        {subtitle && (
          <span className="mt-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#777587]">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
