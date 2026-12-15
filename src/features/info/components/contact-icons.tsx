import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = { viewBox: "0 0 24 24", width: 22, height: 22, "aria-hidden": true } as const;

/** تلفن */
export const PhoneIcon = (props: IconProps) => (
  <svg
    {...base}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
);

/** تلگرام: هواپیمای کاغذی */
export const TelegramIcon = (props: IconProps) => (
  <svg
    {...base}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 4 3 11l6 2.2L11 20l3-4 4.5 3.5L21 4Z" />
    <path d="m9 13.2 8-6.2" />
  </svg>
);

/** اینستاگرام: قاب دوربین */
export const InstagramIcon = (props: IconProps) => (
  <svg
    {...base}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17" cy="7" r="0.6" fill="currentColor" />
  </svg>
);
