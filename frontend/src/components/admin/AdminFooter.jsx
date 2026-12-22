import { Link } from "react-router-dom";

export default function AdminFooter() {
  return (
    <footer className="border-t border-[#c7c4d8] bg-white">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-1.5 px-4 py-4 text-[13px] font-medium text-[#464555] sm:px-6 lg:px-10 2xl:max-w-[1760px]">
        <p className="font-display">
          &copy; 2026 CookConnect Admin Portal. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            to="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-brand-600"
          >
            Privacy Policy
          </Link>
          <span aria-hidden="true">&middot;</span>
          <Link
            to="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-brand-600"
          >
            Terms of Service
          </Link>
          <span aria-hidden="true">&middot;</span>
          <a
            href="mailto:support@cookconnect.com"
            className="transition-colors hover:text-brand-600"
          >
            Support
          </a>
        </div>
      </div>
    </footer>
  );
}
