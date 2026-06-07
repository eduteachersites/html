import { PublicNavbar } from "./Navbar";
import { PublicFooter } from "./Footer";
import { MessageSquare } from "lucide-react";

export function ContactPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicNavbar />
      <main className="max-w-3xl mx-auto px-6 py-20 w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-100 rounded-full mb-4">
            <MessageSquare className="w-7 h-7 text-blue-600" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">Get in Touch</h1>
          <p className="text-gray-500 text-sm">
            Have questions or feedback? We'd love to hear from you.
          </p>
        </div>

        {/* JotForm embed */}
        <div className="flex justify-center">
          <iframe
            title="General Inquiry Contact Form"
            src="https://form.jotform.com/251006614214241"
            style={{ width: "100%", maxWidth: "640px", height: "539px", border: "none" }}
            scrolling="no"
            allowFullScreen
          />
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
