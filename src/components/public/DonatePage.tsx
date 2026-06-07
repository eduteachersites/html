import { Link } from "react-router-dom";
import { PublicNavbar } from "./Navbar";
import { Heart } from "lucide-react";
import { PublicFooter } from "./Footer";

export function DonatePage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicNavbar />
      <main className="max-w-2xl mx-auto px-6 py-20 w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
            <Heart className="w-8 h-8 text-red-500 fill-red-500" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
            Support Good Old HTML
          </h1>
        </div>

        <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Why you should donate to this site
          </h2>
          <p className="text-gray-600 leading-relaxed text-sm">
            Put simply, sometimes useful websites that help a lot of people just
            disappear off the internet. Donating can help to keep this site
            online. If you like this site, please support it so that we can keep
            it alive, pay server and development costs, add great features, make
            creating a website super simple, hire needed staff and help people
            who just want a professional website for their business.
          </p>
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-gray-500 mb-6">
            Every contribution, no matter the size, makes a real difference.
          </p>
          <a
            href="https://www.paypal.com/donate"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition-colors text-sm"
          >
            Donate Now
          </a>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
