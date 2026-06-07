import { Link } from "react-router-dom";
import { PublicNavbar } from "./Navbar";
import { PublicFooter } from "./Footer";

export function HomePage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicNavbar />

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center bg-blue-50 px-6 py-24 text-center">
        <p className="text-sm font-medium text-blue-600 uppercase tracking-widest mb-4">
          Drag and drop website builder
        </p>
        <h1 className="text-6xl md:text-7xl text-gray-900 leading-tight mb-2" style={{ fontFamily: "'Open Sans', sans-serif", fontWeight: 800 }}>
          Build Professional Websites
        </h1>
        <h2 className="text-6xl md:text-7xl text-blue-600 leading-tight mb-8" style={{ fontFamily: "'Open Sans', sans-serif", fontWeight: 800 }}>
          and export them as html pages
        </h2>
        <p className="text-base text-gray-600 max-w-xl mb-10 leading-relaxed">
          Create stunning landing pages, radio stations, and marketing sites
          with our intuitive block-based builder. Everything you need to launch
          your digital presence in minutes.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/builder"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition-colors text-sm shadow"
          >
            Start Building Now
          </Link>
          <Link
            to="/faq"
            className="bg-blue-100 hover:bg-blue-200 text-gray-800 font-semibold px-8 py-3 rounded-lg transition-colors text-sm"
          >
            Learn How it Works
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
