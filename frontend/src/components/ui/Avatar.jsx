import { useState } from "react";
import { uploadUrl } from "../../utils/urls";

const sizes = {
  sm: "size-8 text-xs",
  md: "size-12 text-base",
  lg: "size-24 text-3xl",
  xl: "size-28 text-3xl",
};

function getInitials(name = "Chef") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CC";
}

export default function Avatar({ user, size = "md", className = "" }) {
  const [failedPath, setFailedPath] = useState(null);
  const displayName = user?.full_name || user?.name || "Chef";
  const avatarPath = user?.avatar_path || "";
  const showImage = Boolean(avatarPath) && failedPath !== avatarPath;
  const sizeClasses = sizes[size] || sizes.md;

  if (showImage) {
    return (
      <img
        src={uploadUrl(avatarPath)}
        alt={`${displayName} profile picture`}
        loading="lazy"
        decoding="async"
        onError={() => setFailedPath(avatarPath)}
        className={`shrink-0 rounded-full border border-[#e3e1eb] object-cover ${sizeClasses} ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={`${displayName} profile picture`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-600 font-display font-bold text-white ${sizeClasses} ${className}`}
    >
      {getInitials(displayName)}
    </span>
  );
}
