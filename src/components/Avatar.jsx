import { useState } from "react";

const SIZES = {
  sm: "h-8 w-8 text-sm",
  lg: "h-20 w-20 text-3xl",
};

function Avatar({ name, src, size = "sm" }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const showImage = src && src !== failedSrc;

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft font-semibold text-accent ${SIZES[size]}`}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        initial
      )}
    </span>
  );
}

export default Avatar;
