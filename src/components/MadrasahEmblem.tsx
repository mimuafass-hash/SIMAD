interface MadrasahEmblemProps {
  className?: string;
}

export function MadrasahEmblem({className = 'w-12 h-12'}: MadrasahEmblemProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="12" fill="#0F5132" />
      <path
        d="M32 10L49 20V44L32 54L15 44V20L32 10Z"
        stroke="#D1FAE5"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M21 26C21 20.5 26 16.5 32 16.5C38 16.5 43 20.5 43 26V41H21V26Z"
        fill="#146C43"
        stroke="#FDE68A"
        strokeWidth="1.5"
      />
      <path
        d="M24 37.5C26.5 35.5 29.5 35.5 32 37.5C34.5 35.5 37.5 35.5 40 37.5V27.5C37.5 25.5 34.5 25.5 32 27.5C29.5 25.5 26.5 25.5 24 27.5V37.5Z"
        fill="#FFFFFF"
      />
      <path d="M32 27.5V37.5" stroke="#0F5132" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="32" cy="21.5" r="2" fill="#FDE68A" />
    </svg>
  );
}
