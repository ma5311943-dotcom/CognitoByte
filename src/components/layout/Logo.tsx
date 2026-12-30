import React from "react";

interface LogoProps {
  variant?: "dark" | "light";
  className?: string;
}

/**
 * Brand wordmark using Pacifico with a clean SVG dot accent.
 * variant="dark"  -> brand-600 (navbar / light backgrounds)
 * variant="light" -> white     (footer / dark backgrounds)
 */
export function Logo({ variant = "dark", className = "" }: LogoProps) {
  const isDark = variant === "dark";

  return (
    <span
      className={`inline-flex items-center select-none ${className}`}
      aria-label="CognitoByte"
    >
      <svg
        width="8"
        height="8"
        viewBox="0 0 8 8"
        className="mr-2 shrink-0"
        aria-hidden="true"
      >
        <circle cx="4" cy="4" r="4" fill={isDark ? "#4F6EF7" : "#FFFFFF"} />
      </svg>

      <span
        style={{
          fontFamily: "'Pacifico', cursive",
          fontSize: "1.35rem",
          lineHeight: 1,
          letterSpacing: "-0.01em",
          color: isDark ? "#3a52e8" : "#ffffff",
        }}
      >
        CognitoByte
      </span>
    </span>
  );
}
