export default function Input({
  label,
  labelRight,
  id,
  error,
  hint,
  rightElement,
  className = "",
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-[#1a1c1f]">
          {label}
        </label>
        {labelRight}
      </div>
      <div className="relative flex items-center">
        <input
          id={id}
          aria-invalid={error ? "true" : "false"}
          className={`h-11 w-full rounded-lg border bg-white px-3.5 text-base text-[#1a1c1f] outline-none transition-colors placeholder:text-[#8c8d8f] focus:border-brand-600 focus:ring-2 focus:ring-brand-100 sm:text-sm ${
            rightElement ? "pr-11" : ""
          } ${error ? "border-red-500" : "border-[#c7c4d8]"} ${className}`}
          {...props}
        />
        {rightElement}
      </div>
      {hint && !error && (
        <p className="flex items-center gap-1 text-xs font-medium text-[#777587]">
          <span className="material-icons text-[14px]" aria-hidden="true">
            info
          </span>
          <span>{hint}</span>
        </p>
      )}
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
