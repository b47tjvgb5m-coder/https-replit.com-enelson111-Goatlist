interface GoatRanksIconProps {
  className?: string;
  size?: number;
}

export function GoatRanksIcon({ className = "", size }: GoatRanksIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={size ? undefined : { width: "1em", height: "1em" }}
    >
      {/* Crown base bar */}
      <rect x="2.5" y="17.5" width="19" height="3" rx="1.5" fill="currentColor" />

      {/* Crown body fill — subtle tint */}
      <path
        d="M2.5 17.5 C2.5 15 4.5 8.5 6 9.5 C6.8 10 7 11.5 7.5 13 C8.2 10 9.2 4.5 12 3.5 C14.8 4.5 15.8 10 16.5 13 C17 11.5 17.2 10 18 9.5 C19.5 8.5 21.5 15 21.5 17.5 Z"
        fill="currentColor"
        opacity="0.18"
      />

      {/* Left horn arc */}
      <path
        d="M2.5 17.5 C2.5 15 4.5 8.5 6 9.5 C6.8 10 7 11.5 7.5 13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Left shoulder to center peak */}
      <path
        d="M7.5 13 C8.2 10 9.2 4.5 12 3.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Center peak to right shoulder */}
      <path
        d="M12 3.5 C14.8 4.5 15.8 10 16.5 13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Right horn arc */}
      <path
        d="M16.5 13 C17 11.5 17.2 10 18 9.5 C19.5 8.5 21.5 15 21.5 17.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Crown jewel at center peak */}
      <circle cx="12" cy="3.5" r="1.5" fill="currentColor" />

      {/* Small dots on horn tips */}
      <circle cx="5.8" cy="9.8" r="1" fill="currentColor" />
      <circle cx="18.2" cy="9.8" r="1" fill="currentColor" />
    </svg>
  );
}
