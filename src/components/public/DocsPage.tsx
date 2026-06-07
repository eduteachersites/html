import { PublicNavbar } from "./Navbar";
import { PublicFooter } from "./Footer";

type BlockDoc = {
  name: string;
  category: string;
  description: string;
  jumpTarget?: boolean;
};

const blocks: BlockDoc[] = [
  // Navigation
  {
    name: "Centered Navbar",
    category: "Navigation",
    description:
      "A top navigation bar with your logo centred and links on either side. Supports custom background and text colours.",
  },
  {
    name: "Site Nav Menu",
    category: "Navigation",
    description:
      "A full-featured sticky navigation with optional logo image, text logo, and a configurable set of page links.",
  },

  // Content
  {
    name: "Hero Split",
    category: "Content",
    description:
      "A two-column hero with a headline and CTA on the left and a supporting image on the right.",
  },
  {
    name: "Hero Centered",
    category: "Content",
    description:
      "A centred hero section with a large headline, sub-headline, and up to two CTA buttons.",
  },
  {
    name: "Hero Text",
    category: "Content",
    description:
      "A text-only hero — large headline and sub-headline — with configurable alignment and colour, no image.",
  },
  {
    name: "Features Grid",
    category: "Content",
    description:
      "A three-column grid of icon + title + description cards for showcasing product features or benefits.",
  },
  {
    name: "Text Block",
    category: "Content",
    description:
      "A simple titled body-text section with left, centre, or right alignment. Great for 'About Us' copy.",
  },
  {
    name: "Regular Text",
    category: "Content",
    description:
      "Plain body text with an optional H2 heading. Supports list styles (none, bullet, numbered) and colour.",
  },
  {
    name: "Two Column",
    category: "Content",
    description:
      "Two equal-width text columns side by side, each with its own title and body — ideal for story/mission splits.",
  },
  {
    name: "Featured Text Grid",
    category: "Content",
    description:
      "A bold hero word or phrase on the left paired with a longer description on the right — great for statements.",
  },
  {
    name: "Text Columns",
    category: "Content",
    description:
      "Arrange free-form text in 2, 3, or 4 equal columns for editorial or multi-point layouts.",
  },
  {
    name: "Big Numbered List",
    category: "Content",
    description:
      "A numbered list with large, coloured circle numbers — perfect for step-by-step guides or top-N articles.",
  },
  {
    name: "Block Quote",
    category: "Content",
    description:
      "A stylish pull-quote with optional large quotation mark icon and author attribution. Supports italic and font sizing.",
    jumpTarget: true,
  },
  {
    name: "Call to Action",
    category: "Content",
    description:
      "A single centred CTA button with solid, outline, or ghost style options and a configurable destination link.",
    jumpTarget: true,
  },
  {
    name: "CTA Banner",
    category: "Content",
    description:
      "A full-width tinted banner with a headline, sub-headline, and one CTA button — ideal at the end of a page.",
    jumpTarget: true,
  },
  {
    name: "Full Width Callout",
    category: "Content",
    description:
      "A colourful full-width stripe with callout text on the left and an action button on the right.",
    jumpTarget: true,
  },
  {
    name: "Testimonials",
    category: "Content",
    description:
      "Three-up customer quote cards with name and role. Use the original Testimonials block for a clean grid layout.",
  },
  {
    name: "Testimonials (Block)",
    category: "Content",
    description:
      "Customer testimonial cards with optional avatar images and star ratings, configurable in a vertical list.",
  },
  {
    name: "Stats Bar",
    category: "Content",
    description:
      "A horizontal row of bold stat figures with labels — e.g. '10K+ Users' — on a dark or coloured background.",
  },
  {
    name: "Social Proof",
    category: "Content",
    description:
      "Review star rating, total review count, and platform badges (Product Hunt, G2, Trustpilot) in one section.",
  },
  {
    name: "Before / After",
    category: "Content",
    description:
      "A two-panel comparison block contrasting a 'before' scenario with an 'after' outcome — great for landing pages.",
  },
  {
    name: "FAQ",
    category: "Content",
    description:
      "A static question-and-answer list separated by horizontal rules. Add as many Q&A pairs as you need.",
  },
  {
    name: "FAQ Accordion",
    category: "Content",
    description:
      "An expandable accordion FAQ where each question collapses and expands its answer on click.",
  },
  {
    name: "Pricing Table",
    category: "Content",
    description:
      "A classic tiered pricing comparison with plan name, price, feature list, and a CTA button per plan.",
  },
  {
    name: "Blog Grid",
    category: "Content",
    description:
      "A three-column grid of blog post cards with thumbnail image, date, title, excerpt, and a link.",
  },
  {
    name: "Team Section",
    category: "Content",
    description:
      "Photo + name + role cards in a responsive grid — use for About pages or Meet-the-Team sections.",
  },
  {
    name: "Team Members",
    category: "Content",
    description:
      "Staff profile cards with photo, name, and a short bio. Supports a configurable section background colour.",
  },
  {
    name: "Countdown Timer",
    category: "Content",
    description:
      "A live countdown to a target date displayed as days / hours / minutes / seconds — ideal for launches.",
  },
  {
    name: "Section Divider",
    category: "Content",
    description:
      "A thin horizontal rule or spacer to separate sections. Choose line style and vertical spacing.",
  },
  {
    name: "App Store Links",
    category: "Content",
    description:
      "Apple App Store and Google Play download buttons with a short subtitle and configurable alignment.",
  },
  {
    name: "Card – Icons Style",
    category: "Content",
    description:
      "A grid of icon + title + description cards using Lucide icons, configurable in 2, 3, or 4 columns.",
  },
  {
    name: "Web Feature Cards",
    category: "Content",
    description:
      "Feature cards with an image, title, and description, arranged in a 2- or 3-column grid.",
  },
  {
    name: "Social Links",
    category: "Content",
    description:
      "A row of social-media icon links (Twitter, Facebook, Instagram, LinkedIn, TikTok) with alignment control.",
  },
  {
    name: "Share This Page",
    category: "Content",
    description:
      "Social sharing buttons for Twitter, Facebook, WhatsApp, email, LinkedIn, and copy-link in one widget.",
  },
  {
    name: "My Feed",
    category: "Content",
    description:
      "Embed an RSS/blog feed or other platform feed directly into your page via paste-in embed code.",
  },

  // Forms
  {
    name: "Contact Form",
    category: "Forms",
    description:
      "A name/email/message contact form with customisable heading, sub-heading, and accent colour.",
  },
  {
    name: "Form Embed",
    category: "Forms",
    description:
      "Paste any third-party form embed code (Jotform, Typeform, Tally, etc.) and it renders inline.",
  },
  {
    name: "Newsletter Signup",
    category: "Forms",
    description:
      "An email capture field with a subscribe button. Pairs well with your email marketing platform's embed.",
  },

  // Media
  {
    name: "Full Width Image",
    category: "Media",
    description:
      "A single image stretched the full width of the page with an optional caption and configurable height.",
  },
  {
    name: "Image",
    category: "Media",
    description:
      "Place one image full-width, or up to three images in a 2- or 3-column layout with alt text.",
  },
  {
    name: "Image + Text",
    category: "Media",
    description:
      "Two columns — an image on one side and headline + body text + CTA on the other. Image side is configurable.",
  },
  {
    name: "Image Gallery",
    category: "Media",
    description:
      "A responsive masonry-style grid of photos. Add up to six images with alt text.",
  },
  {
    name: "Picture Gallery",
    category: "Media",
    description:
      "A photo gallery with up to 4 columns and optional captions per photo.",
  },
  {
    name: "Hero Image",
    category: "Media",
    description:
      "A full-width banner image with a dark overlay and centred title + subtitle text on top.",
  },
  {
    name: "Video Embed",
    category: "Media",
    description:
      "Embed a YouTube or Vimeo video by URL with a section heading and dark background.",
  },
  {
    name: "Embed Video",
    category: "Media",
    description:
      "Paste any YouTube URL or raw iframe embed code to render a video player inline.",
  },
  {
    name: "Video Gallery (Rows)",
    category: "Media",
    description:
      "A Netflix-style layout of video rows grouped by category, each with a short description.",
  },
  {
    name: "Logo Bar",
    category: "Media",
    description:
      "A horizontal strip of client or partner logo placeholders with a 'Trusted By' heading.",
  },
  {
    name: "Map Embed",
    category: "Media",
    description:
      "Embed a Google Maps location iframe with a configurable heading and height.",
  },
  {
    name: "My Stream",
    category: "Media",
    description:
      "A live radio stream player — paste a stream URL and it renders a minimal audio player widget.",
  },

  // Monetization
  {
    name: "Buy Button",
    category: "Monetization",
    description:
      "A product card with name, price, description, and a CTA button linking to your checkout or payment page.",
  },
  {
    name: "Affiliate Links",
    category: "Monetization",
    description:
      "A list of affiliate product links with name, description, and optional badge (e.g. 'Popular', 'New').",
  },
  {
    name: "Donation Block",
    category: "Monetization",
    description:
      "A support/donation section with preset amounts and a CTA button linking to your donation page.",
  },
  {
    name: "Pricing Table (Monetization)",
    category: "Monetization",
    description:
      "A clean pricing plans table with plan name, monthly price, feature list, and optional 'Popular' badge.",
  },
  {
    name: "Ad: 300×250 with Text",
    category: "Monetization",
    description:
      "A 300×250 display banner ad slot with a text or HTML content area beside it — link the banner to any URL.",
  },
  {
    name: "Ad: 728×90 Banner",
    category: "Monetization",
    description:
      "A centred 728×90 leaderboard banner slot linked to any destination URL.",
  },
  {
    name: "Google AdSense",
    category: "Monetization",
    description:
      "Paste your Google AdSense ad unit code here and it will be injected into the exported page.",
  },

  // Analytics
  {
    name: "Analytics Pixel",
    category: "Analytics",
    description:
      "Adds a Google Analytics or other pixel tracking code to the page with an optional visible banner indicator.",
  },
  {
    name: "Google Analytics",
    category: "Analytics",
    description:
      "Paste your GA4 or Universal Analytics snippet and it will be injected into the exported page's head.",
  },
  {
    name: "Other Analytics",
    category: "Analytics",
    description:
      "A free-form field for any custom tracking or analytics script not covered by the dedicated blocks.",
  },
  {
    name: "Custom Header Code",
    category: "Analytics",
    description:
      "Inject arbitrary code (meta tags, fonts, scripts) into the <head> of the exported page.",
  },
  {
    name: "Cookie Consent",
    category: "Analytics",
    description:
      "A GDPR-style cookie consent banner with accept and decline buttons, shown at the bottom of the page.",
  },
  {
    name: "Website SEO Settings",
    category: "Analytics",
    description:
      "Set the page's SEO title, meta description, URL slug, and internal name used during ZIP export.",
  },

  // Footer
  {
    name: "Simple Footer",
    category: "Footer",
    description:
      "A one-line footer with company name, copyright year, and up to three text links.",
  },
  {
    name: "Footer Columns",
    category: "Footer",
    description:
      "A multi-column footer with logo, tagline, and grouped navigation link columns.",
  },
  {
    name: "Social Footer",
    category: "Footer",
    description:
      "A footer with company name, tagline, and a row of social media icon links.",
  },
  {
    name: "Footer – Plain",
    category: "Footer",
    description:
      "A minimal plain footer with copyright text and an optional 'Made with love' line.",
  },
  {
    name: "Footer w/ Columns",
    category: "Footer",
    description:
      "A dark multi-column footer with optional social icons and configurable link groups.",
  },
  {
    name: "Footer Terms",
    category: "Footer",
    description:
      "A footer bar with a 'Made with love' tagline on the left and Terms, Privacy, and Contact links on the right.",
  },

  // Custom
  {
    name: "Custom HTML",
    category: "Content",
    description:
      "Paste any raw HTML and it will be rendered as-is in the builder and exported verbatim.",
  },
];

const CATEGORIES = [
  "Navigation",
  "Content",
  "Forms",
  "Media",
  "Monetization",
  "Analytics",
  "Footer",
];

const JUMP_TARGETS = [
  "Block Quote",
  "Call to Action",
  "CTA Banner",
  "Full Width Callout",
];

export function DocsPage() {
  const grouped = CATEGORIES.map((cat) => ({
    category: cat,
    items: blocks.filter((b) => b.category === cat),
  }));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <PublicNavbar />

      <main className="max-w-3xl mx-auto px-6 py-20 w-full">
        {/* Page header */}
        <div className="mb-14">
          <h1 className="text-5xl font-extrabold text-gray-900 mb-5 leading-tight tracking-tight">
            Block Documentation
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed">
            Every block available in the builder, organised by category. Drag
            any block from the sidebar onto the canvas to add it to your page.
          </p>
        </div>

        {/* Block sections by category */}
        {grouped.map(({ category, items }) =>
          items.length === 0 ? null : (
            <section key={category} className="mb-16">
              {/* Category header */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-xs font-bold uppercase tracking-widest text-white bg-gray-800 px-3 py-1.5 rounded-md">
                  {category}
                </span>
                <span className="text-xs text-gray-400 font-medium">
                  {items.length} {items.length === 1 ? "block" : "blocks"}
                </span>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 shadow-sm overflow-hidden">
                {items.map((block) => (
                  <div
                    key={block.name}
                    className="flex gap-4 px-5 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <span className="text-base font-semibold text-gray-900">
                          {block.name}
                        </span>
                        {block.jumpTarget && (
                          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-semibold">
                            Jump To
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {block.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )
        )}

        {/* Jump To note */}
        <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 px-6 py-6">
          <h2 className="text-sm font-bold text-indigo-800 uppercase tracking-widest mb-2">
            Jump To — Anchor Navigation
          </h2>
          <p className="text-sm text-indigo-900 leading-relaxed mb-4">
            The following four blocks support anchor-link navigation. In the
            Config Drawer you can set an <strong>ID</strong> on the block, then
            link to it with{" "}
            <code className="bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-mono text-xs">
              #your-id
            </code>{" "}
            in any navigation link or button — the exported page will scroll
            straight to that section.
          </p>
          <ul className="space-y-2">
            {JUMP_TARGETS.map((name) => (
              <li
                key={name}
                className="flex items-center gap-2.5 text-sm font-medium text-indigo-900"
              >
                <span className="w-2 h-2 rounded-full bg-indigo-400 flex-shrink-0" />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
