import { PublicNavbar } from "./Navbar";
import { PublicFooter } from "./Footer";

const faqs = [
  {
    question: "Where is my account?",
    answer:
      "Good Old Html is a local storage app. This means all your work is saved in your browser and on your computer. With local storage apps, you have to take a little more responsibility for saving your work. So, you have to remember one important thing. With local storage, when you clear your browser's history, all your work disappears. So, it's a good idea to regularly export your html projects to your computer.",
  },
  {
    question: "How can I save all my projects?",
    answer:
      "To save all your projects, click on the Save My Work button. Click Export. This allows you to export your work as a JSON file. Then, if you clear your history or just want to take your work to a new computer, click Import to import your work and you'll have it again. We recommend exporting your work each time you work. Think of it as your save button that you would use if you were working on a document in Microsoft Word or other offline software.",
  },
  {
    question: "😊 But don't you want to reattach the apron strings?",
    answer:
      "Well, right now I am doing my Bachelor of Education and don't have so much time to monitor users of this site and their accounts. So, the solution is no accounts. However, I created this app and thought I should share it. The best way to do that is a local storage app where you manage your own content and just remember to click save. Don't worry. You'll be fine. Just click the + sign, build your site, export it and upload to file manager in your hosting. You'll be OK. I promise.",
  },
  {
    question: "Is it really free?",
    answer:
      "Yes, you can build and export your site for free. We appreciate donations to support development!",
  },
  {
    question: "Can I use my own domain?",
    answer:
      "When you export the site, you get a clean HTML file that you can host anywhere, including on your own domain.",
  },
  {
    question: "How do I add tracking?",
    answer:
      "We have built-in blocks for Google Analytics and Google AdSense in the builder sidebar.",
  },
];

export function FAQPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicNavbar />
      <main className="max-w-3xl mx-auto px-6 py-20 w-full">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-12">
          Frequently Asked Questions
        </h1>
        <div className="space-y-8">
          {faqs.map((faq, i) => (
            <div key={i} className="border-b border-gray-200 pb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {faq.question}
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
