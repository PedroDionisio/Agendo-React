import { Link } from "react-router-dom";
import { APP_NAME } from "../utils/appName";

function LogoMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="h-7 w-7 shrink-0"
    >
      <rect width="32" height="32" rx="8" fill="#2747e6" />
      <g
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="7.5" y="9" width="17" height="15.5" rx="3" />
        <path d="M7.5 13.5h17M12 6.8v4M20 6.8v4" />
        <path d="M12.2 19.2l2.6 2.6 4.8-5" />
      </g>
    </svg>
  );
}

function Logo({ light = false }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2 font-semibold ${
        light ? "text-white" : "text-ink"
      }`}
    >
      <LogoMark />
      {APP_NAME}
    </Link>
  );
}

export default Logo;
