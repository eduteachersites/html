import { useEffect, useState } from "react";
import { Heart, X } from "lucide-react";

const KO_FI_URL = "https://ko-fi.com/nejoapps";
const POPUP_DELAY_MS = 10 * 60 * 1000; // 10 minutes
const LOCK_DURATION_SECS = 30;
const SESSION_KEY = "donation_popup_shown";

export function DonationPopup() {
  const [visible, setVisible] = useState(false);
  const [locked, setLocked] = useState(true);
  const [countdown, setCountdown] = useState(LOCK_DURATION_SECS);

  useEffect(() => {
    // Only show once per visit
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const showTimer = setTimeout(() => {
      setVisible(true);
      sessionStorage.setItem(SESSION_KEY, "true");

      // Unlock dismiss after 30 seconds
      let remaining = LOCK_DURATION_SECS;
      setCountdown(remaining);
      const countdownInterval = setInterval(() => {
        remaining -= 1;
        setCountdown(remaining);
        if (remaining <= 0) {
          clearInterval(countdownInterval);
          setLocked(false);
        }
      }, 1000);
    }, POPUP_DELAY_MS);

    return () => clearTimeout(showTimer);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={locked ? undefined : () => setVisible(false)}
      />

      {/* Modal */}
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 text-center animate-fade-in-up">
        {/* Close button */}
        <button
          onClick={() => setVisible(false)}
          disabled={locked}
          className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors ${
            locked
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
          }`}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-5">
          <div className="bg-red-50 rounded-full p-4">
            <Heart size={36} className="text-red-500 fill-red-400" />
          </div>
        </div>

        {/* Heading */}
        <h2
          className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3 leading-tight"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          Support Local Storage Apps
        </h2>

        {/* Subheading */}
        <p className="text-lg font-semibold text-gray-700 mb-4">
          Keep this website on the internet.
        </p>

        {/* Body */}
        <p className="text-gray-600 text-base mb-7 leading-relaxed">
          If you haven't done so already, please support us by making a donation
          of <span className="font-bold text-gray-900">$5 or more</span> to
          cover the cost of development, hosting, and adding new features.
        </p>

        {/* Donate button */}
        <a
          href={KO_FI_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full bg-[#1877F2] hover:bg-[#1464d8] text-white text-lg font-bold py-4 px-6 rounded-xl transition-transform hover:scale-105 shadow-lg mb-4"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          ☕ Donate on Ko-fi →
        </a>

        {/* Lock countdown */}
        {locked && (
          <p className="text-sm text-gray-400">
            You can close this in{" "}
            <span className="font-semibold text-gray-500">{countdown}s</span>
          </p>
        )}
        {!locked && (
          <button
            onClick={() => setVisible(false)}
            className="text-sm text-gray-400 hover:text-gray-600 underline transition-colors"
          >
            No thanks, close
          </button>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.35s ease-out;
        }
      `}</style>
    </div>
  );
}
