import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { HomePage } from "./components/public/HomePage";
import { FAQPage } from "./components/public/FAQPage";
import { DonatePage } from "./components/public/DonatePage";
import { SaveMyWorkPage } from "./components/public/SaveMyWorkPage";
import { ContactPage } from "./components/public/ContactPage";
import { DocsPage } from "./components/public/DocsPage";
import { Builder } from "./components/builder/Builder";

function App() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/donate" element={<DonatePage />} />
          <Route path="/save" element={<SaveMyWorkPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/builder" element={<Builder />} />
        </Routes>
      </>
    </Suspense>
  );
}

export default App;
