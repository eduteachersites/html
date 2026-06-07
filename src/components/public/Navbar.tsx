import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "FAQ", to: "/faq" },
  { label: "Donate", to: "/donate" },
  { label: "Save My Work", to: "/save" },
  { label: "Docs", to: "/docs" },
  { label: "Contact Us", to: "/contact" },
];

export function PublicNavbar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center shrink-0">
          <span
            className="text-gray-900 text-base sm:text-lg tracking-tight leading-tight"
            style={{ fontFamily: "'Open Sans', sans-serif", fontWeight: 800 }}
          >
            Good Old<br className="sm:hidden" /> HTML
          </span>
        </Link>

        {/* Desktop Nav links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === link.to
                  ? "text-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Donate button */}
          <a
            href="https://ko-fi.com/nejoapps"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 bg-[#FF5E5B] hover:bg-[#e54e4b] text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            ☕ Donate
          </a>

          {/* Desktop CTA */}
          <Link
            to="/builder"
            className="hidden sm:block bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm"
          >
            Create a Site
          </Link>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
                pathname === link.to
                  ? "text-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <a
            href="https://ko-fi.com/nejoapps"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="mt-1 flex items-center justify-center gap-2 bg-[#FF5E5B] hover:bg-[#e54e4b] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm text-center"
          >
            ☕ Donate — Help Keep This Site Running
          </a>
          <Link
            to="/builder"
            onClick={() => setMobileOpen(false)}
            className="mt-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm text-center"
          >
            Create a Site
          </Link>
        </div>
      )}
    </nav>
  );
}
