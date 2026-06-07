import { BlockDefinition, BlockCategory } from "@/types/builder";

export const BLOCK_DEFINITIONS: BlockDefinition[] = [
  // Navigation
  {
    type: "nav-centered",
    name: "Centered Navbar",
    category: "Navigation",
    icon: "AlignCenter",
    description: "Centered logo navigation",
    defaultConfig: {
      logo: "MySite",
      links: [
        { label: "Home", href: "#" },
        { label: "About", href: "#" },
        { label: "Blog", href: "#" },
        { label: "Contact", href: "#" },
      ],
      bgColor: "#111318",
      textColor: "#ffffff",
      navFontFamily: "system-ui, -apple-system, sans-serif",
    },
  },
  // Content
  {
    type: "hero-split",
    name: "Hero Split",
    category: "Content",
    icon: "Layout",
    description: "Split hero with text and image",
    defaultConfig: {
      headline: "Build Something Amazing",
      subheadline: "The fastest way to launch your website without any coding.",
      ctaText: "Get Started",
      ctaHref: "#",
      imageUrl: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&q=80",
      bgColor: "#ffffff",
      textColor: "#111318",
    },
  },
  {
    type: "hero-centered",
    name: "Hero Centered",
    category: "Content",
    icon: "AlignCenter",
    description: "Centered hero section with CTA",
    defaultConfig: {
      headline: "Welcome to My Website",
      subheadline: "Create beautiful websites without writing a single line of code.",
      ctaText: "Start Free Trial",
      ctaHref: "#",
      ctaSecondaryText: "Learn More",
      ctaSecondaryHref: "#",
      bgColor: "#111318",
      textColor: "#ffffff",
      accentColor: "#00D4AA",
    },
  },
  {
    type: "features-grid",
    name: "Features Grid",
    category: "Content",
    icon: "Grid",
    description: "3-column features grid",
    defaultConfig: {
      headline: "Why Choose Us",
      features: [
        { icon: "Zap", title: "Fast", description: "Lightning-fast performance out of the box." },
        { icon: "Shield", title: "Secure", description: "Enterprise-grade security built-in." },
        { icon: "Heart", title: "Loved", description: "Trusted by thousands of users worldwide." },
      ],
      bgColor: "#f9fafb",
      textColor: "#111318",
    },
  },
  {
    type: "text-block",
    name: "Text Block",
    category: "Text",
    icon: "Type",
    description: "Rich text content block",
    defaultConfig: {
      title: "About Us",
      body: "We are a passionate team of designers and developers building tools that help people create beautiful things on the web. Our mission is to democratize web design.",
      alignment: "left",
      bgColor: "#ffffff",
      textColor: "#111318",
    },
  },
  {
    type: "two-column",
    name: "Two Column",
    category: "Content",
    icon: "Columns",
    description: "Two column layout with text",
    defaultConfig: {
      leftTitle: "Our Story",
      leftBody: "Founded in 2024, we set out to build the simplest website builder on the planet.",
      rightTitle: "Our Mission",
      rightBody: "Empower anyone to publish to the web without writing a single line of code.",
      bgColor: "#ffffff",
      textColor: "#111318",
    },
  },
  {
    type: "testimonials",
    name: "Testimonials",
    category: "Content",
    icon: "Quote",
    description: "Customer testimonials section",
    defaultConfig: {
      headline: "What Our Customers Say",
      testimonials: [
        { quote: "This tool changed how I build websites forever.", author: "Jane D.", role: "Freelancer" },
        { quote: "Incredibly easy to use and the output is clean HTML.", author: "Mark T.", role: "Designer" },
        { quote: "The best investment I've made for my business.", author: "Sarah K.", role: "Entrepreneur" },
      ],
      bgColor: "#f9fafb",
      textColor: "#111318",
    },
  },
  {
    type: "cta-banner",
    name: "CTA Banner",
    category: "Content",
    icon: "Megaphone",
    description: "Call to action banner",
    defaultConfig: {
      headline: "Ready to Get Started?",
      subheadline: "Join thousands of creators building with Simple HTML Sites.",
      ctaText: "Start Building",
      ctaHref: "#",
      bgColor: "#00D4AA",
      textColor: "#111318",
    },
  },
  {
    type: "faq",
    name: "FAQ",
    category: "Content",
    icon: "HelpCircle",
    description: "Frequently asked questions",
    defaultConfig: {
      headline: "Frequently Asked Questions",
      faqs: [
        { question: "How does it work?", answer: "Simply drag and drop blocks to build your page, then export as clean HTML." },
        { question: "Do I need to know how to code?", answer: "No! Everything is visual and no coding knowledge is required." },
        { question: "Can I export my site?", answer: "Yes, you can export your entire site as a ZIP file of clean HTML/CSS/JS." },
      ],
      bgColor: "#ffffff",
      textColor: "#111318",
    },
  },
  {
    type: "team",
    name: "Team Section",
    category: "Content",
    icon: "Users",
    description: "Team members grid",
    defaultConfig: {
      headline: "Meet Our Team",
      members: [
        { name: "Alice Johnson", role: "CEO & Founder", imageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b77c?w=200&q=80" },
        { name: "Bob Smith", role: "Lead Designer", imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80" },
        { name: "Carol White", role: "Head of Engineering", imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80" },
      ],
      bgColor: "#ffffff",
      textColor: "#111318",
    },
  },
  {
    type: "stats",
    name: "Stats Bar",
    category: "Content",
    icon: "BarChart2",
    description: "Key statistics display",
    defaultConfig: {
      stats: [
        { value: "10K+", label: "Users" },
        { value: "50K+", label: "Sites Built" },
        { value: "99%", label: "Uptime" },
        { value: "4.9★", label: "Rating" },
      ],
      bgColor: "#111318",
      textColor: "#ffffff",
      accentColor: "#00D4AA",
    },
  },
  {
    type: "contact-form",
    name: "Contact Form",
    category: "Forms",
    icon: "Mail",
    description: "Contact form section",
    defaultConfig: {
      headline: "Get In Touch",
      subheadline: "We'd love to hear from you. Send us a message and we'll respond as soon as possible.",
      bgColor: "#ffffff",
      textColor: "#111318",
      accentColor: "#00D4AA",
    },
  },
  {
    type: "form-embed",
    name: "Form Embed",
    category: "Forms",
    icon: "ClipboardList",
    description: "Paste a Jotform, Typeform, or any form embed code",
    defaultConfig: {
      headline: "",
      embedCode: "",
      bgColor: "#ffffff",
    },
  },
  {
    type: "pricing",
    name: "Pricing Table",
    category: "Content",
    icon: "DollarSign",
    description: "Pricing plans comparison",
    defaultConfig: {
      headline: "Simple, Transparent Pricing",
      plans: [
        { name: "Starter", price: "$0", period: "/mo", features: ["5 pages", "10 blocks", "ZIP export"], cta: "Get Started", highlighted: false },
        { name: "Pro", price: "$19", period: "/mo", features: ["Unlimited pages", "All 34 blocks", "Priority support", "Custom domain"], cta: "Start Free Trial", highlighted: true },
        { name: "Agency", price: "$49", period: "/mo", features: ["Everything in Pro", "10 projects", "White label", "API access"], cta: "Contact Us", highlighted: false },
      ],
      bgColor: "#f9fafb",
      textColor: "#111318",
      accentColor: "#00D4AA",
    },
  },
  {
    type: "blog-grid",
    name: "Blog Grid",
    category: "Content",
    icon: "FileText",
    description: "Blog posts grid",
    defaultConfig: {
      headline: "Latest Articles",
      posts: [
        { title: "Getting Started with Web Design", date: "Jan 1, 2025", excerpt: "Learn the fundamentals of creating beautiful websites.", imageUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400&q=80", href: "#" },
        { title: "The Future of No-Code Tools", date: "Jan 15, 2025", excerpt: "Explore how no-code is transforming the web industry.", imageUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&q=80", href: "#" },
        { title: "Tips for Better Conversion Rates", date: "Feb 1, 2025", excerpt: "Proven strategies to increase your website conversions.", imageUrl: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=400&q=80", href: "#" },
      ],
      bgColor: "#ffffff",
      textColor: "#111318",
    },
  },
  // Media
  {
    type: "image-full",
    name: "Full Width Image",
    category: "Media",
    icon: "Image",
    description: "Full-width image banner",
    defaultConfig: {
      imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80",
      altText: "Banner image",
      height: "400px",
      caption: "",
    },
  },
  {
    type: "image-gallery",
    name: "Image Gallery",
    category: "Media",
    icon: "Images",
    description: "Grid image gallery",
    defaultConfig: {
      headline: "Gallery",
      images: [
        { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80", alt: "Gallery 1" },
        { url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&q=80", alt: "Gallery 2" },
        { url: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&q=80", alt: "Gallery 3" },
        { url: "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=400&q=80", alt: "Gallery 4" },
        { url: "https://images.unsplash.com/photo-1682685796063-d2604827f7b3?w=400&q=80", alt: "Gallery 5" },
        { url: "https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=400&q=80", alt: "Gallery 6" },
      ],
      bgColor: "#ffffff",
    },
  },
  {
    type: "video-embed",
    name: "Video Embed",
    category: "Media",
    icon: "Play",
    description: "YouTube/Vimeo embed",
    defaultConfig: {
      headline: "Watch Our Demo",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      bgColor: "#111318",
      textColor: "#ffffff",
    },
  },
  {
    type: "logo-bar",
    name: "Logo Bar",
    category: "Media",
    icon: "Building",
    description: "Client/partner logo strip",
    defaultConfig: {
      headline: "Trusted By",
      logos: [
        { name: "Acme Corp", placeholder: true },
        { name: "Globex", placeholder: true },
        { name: "Initech", placeholder: true },
        { name: "Umbrella", placeholder: true },
        { name: "Stark Industries", placeholder: true },
      ],
      bgColor: "#f9fafb",
      textColor: "#6b7280",
    },
  },
  // Monetization
  {
    type: "buy-button",
    name: "Buy Button",
    category: "Monetization",
    icon: "ShoppingCart",
    description: "Simple buy/checkout button",
    defaultConfig: {
      productName: "Premium Package",
      price: "$97",
      description: "Everything you need to get started",
      ctaText: "Buy Now",
      ctaHref: "#",
      bgColor: "#ffffff",
      textColor: "#111318",
      accentColor: "#00D4AA",
    },
  },
  {
    type: "affiliate-links",
    name: "Affiliate Links",
    category: "Monetization",
    icon: "Link",
    description: "Affiliate product links section",
    defaultConfig: {
      headline: "Recommended Tools",
      links: [
        { name: "Tool 1", description: "The best tool for X", href: "#", badge: "Popular" },
        { name: "Tool 2", description: "Perfect for beginners", href: "#", badge: "New" },
        { name: "Tool 3", description: "Professional grade solution", href: "#", badge: "" },
      ],
      bgColor: "#ffffff",
      textColor: "#111318",
    },
  },
  {
    type: "newsletter",
    name: "Newsletter Signup",
    category: "Forms",
    icon: "Send",
    description: "Email newsletter signup form",
    defaultConfig: {
      headline: "Join Our Newsletter",
      subheadline: "Get the latest updates delivered straight to your inbox.",
      placeholder: "Enter your email",
      ctaText: "Subscribe",
      bgColor: "#111318",
      textColor: "#ffffff",
      accentColor: "#00D4AA",
    },
  },
  {
    type: "donation",
    name: "Donation Block",
    category: "Monetization",
    icon: "Heart",
    description: "Support/donation section",
    defaultConfig: {
      headline: "Support Our Work",
      subheadline: "Your contribution helps us keep creating amazing content.",
      amounts: ["$5", "$10", "$25", "$50"],
      ctaText: "Donate Now",
      ctaHref: "#",
      bgColor: "#f9fafb",
      textColor: "#111318",
      accentColor: "#F5A623",
    },
  },
  // Analytics
  {
    type: "analytics-banner",
    name: "Analytics Pixel",
    category: "Analytics",
    icon: "Activity",
    description: "Google Analytics / tracking setup",
    defaultConfig: {
      provider: "Google Analytics",
      trackingId: "GA-XXXXXXXX",
      showBanner: true,
      bannerText: "📊 Analytics tracking active",
      bgColor: "#1A1D24",
      textColor: "#00D4AA",
    },
  },
  {
    type: "cookie-consent",
    name: "Cookie Consent",
    category: "Analytics",
    icon: "Cookie",
    description: "GDPR cookie consent banner",
    defaultConfig: {
      message: "We use cookies to improve your experience on our site.",
      acceptText: "Accept All",
      declineText: "Decline",
      bgColor: "#21252E",
      textColor: "#ffffff",
      accentColor: "#00D4AA",
    },
  },
  // Footer
  {
    type: "footer-simple",
    name: "Simple Footer",
    category: "Footer",
    icon: "Minus",
    description: "Simple one-line footer",
    defaultConfig: {
      companyName: "MySite",
      year: new Date().getFullYear().toString(),
      links: [
        { label: "Privacy", href: "#" },
        { label: "Terms", href: "#" },
        { label: "Contact", href: "#" },
      ],
      bgColor: "#111318",
      textColor: "#9ca3af",
    },
  },
  {
    type: "footer-social",
    name: "Social Footer",
    category: "Footer",
    icon: "Share2",
    description: "Footer with editable social icons (left) and policy links (right)",
    defaultConfig: {
      companyName: "MySite",
      tagline: "Stay connected",
      socials: [
        { platform: "Facebook", icon: "Facebook", href: "#" },
        { platform: "Twitter / X", icon: "Twitter", href: "#" },
        { platform: "Instagram", icon: "Instagram", href: "#" },
        { platform: "LinkedIn", icon: "Linkedin", href: "#" },
        { platform: "YouTube", icon: "Youtube", href: "#" },
        { platform: "TikTok", icon: "Music2", href: "#" },
      ],
      termsLabel: "Terms",
      termsHref: "#",
      privacyLabel: "Privacy",
      privacyHref: "#",
      contactLabel: "Contact Us",
      contactHref: "#",
      bgColor: "#111318",
      textColor: "#9ca3af",
      iconColor: "#ffffff",
      accentColor: "#00D4AA",
      alignment: "left",
    },
  },
  {
    type: "countdown",
    name: "Countdown Timer",
    category: "Content",
    icon: "Clock",
    description: "Launch countdown timer",
    defaultConfig: {
      headline: "Launching Soon",
      subheadline: "Something amazing is coming. Stay tuned!",
      targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      bgColor: "#111318",
      textColor: "#ffffff",
      accentColor: "#00D4AA",
    },
  },
  {
    type: "divider",
    name: "Section Divider",
    category: "Content",
    icon: "Minus",
    description: "Visual section separator",
    defaultConfig: {
      style: "line",
      bgColor: "#ffffff",
      lineColor: "#e5e7eb",
      spacing: "md",
    },
  },
  {
    type: "map-embed",
    name: "Map Embed",
    category: "Media",
    icon: "MapPin",
    description: "Google Maps location embed",
    defaultConfig: {
      headline: "Find Us",
      mapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d387193.30591910525!2d-74.25987368715491!3d40.697149422113014!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1625000000000",
      height: "400",
      bgColor: "#ffffff",
      textColor: "#111318",
    },
  },
  {
    type: "before-after",
    name: "Before / After",
    category: "Content",
    icon: "Sliders",
    description: "Before and after comparison",
    defaultConfig: {
      headline: "See The Difference",
      beforeLabel: "Before",
      beforeText: "Struggling with complicated website builders that require coding knowledge and months to learn.",
      afterLabel: "After",
      afterText: "Launching beautiful websites in minutes with drag-and-drop simplicity.",
      bgColor: "#f9fafb",
      textColor: "#111318",
      accentColor: "#00D4AA",
    },
  },
  {
    type: "social-proof",
    name: "Social Proof",
    category: "Content",
    icon: "Star",
    description: "Review stars and count",
    defaultConfig: {
      rating: "4.9",
      reviewCount: "2,400+",
      headline: "Loved by creators worldwide",
      platforms: ["Product Hunt", "G2", "Trustpilot"],
      bgColor: "#ffffff",
      textColor: "#111318",
      accentColor: "#F5A623",
    },
  },

  // ── NEW 35 BLOCKS ──────────────────────────────────────────────────────────

  // 1. Ad: 300×250 with Text
  {
    type: "ad-300x250",
    name: "Ad: 300×250 with Text",
    category: "Monetization",
    icon: "Tv",
    description: "300×250 banner with side text content",
    defaultConfig: {
      bannerImageUrl: "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=300&h=250&fit=crop",
      destinationLink: "#",
      sideMode: "text",
      sideHeading: "Advertise Here",
      sideText: "Reach thousands of engaged readers. Contact us for advertising opportunities.",
      sideContent: "<h3>Advertise Here</h3><p>300×250 Banner</p>",
      layout: "text-left",
      textColor: "#111318",
      bgColor: "#f8fafc",
    },
  },

  // 2. Ad: 728×90 Banner
  {
    type: "ad-728x90",
    name: "Ad: 728×90 Banner",
    category: "Monetization",
    icon: "RectangleHorizontal",
    description: "Centered 728×90 leaderboard banner",
    defaultConfig: {
      bannerImageUrl: "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=728&h=90&fit=crop",
      destinationLink: "#",
      bgColor: "#ffffff",
    },
  },

  // 3. App Store Links
  {
    type: "app-store-links",
    name: "App Store Links",
    category: "Content",
    icon: "Smartphone",
    description: "App Store and Google Play download buttons",
    defaultConfig: {
      sectionTitle: "Get Our App",
      subtitle: "Available now.",
      appStoreUrl: "#",
      googlePlayUrl: "#",
      alignment: "center",
      bgColor: "#f8fafc",
    },
  },

  // 4. Big Numbered List
  {
    type: "big-numbered-list",
    name: "Big Numbered List",
    category: "Content",
    icon: "ListOrdered",
    description: "Dramatic numbered list with large circle numbers",
    defaultConfig: {
      fontSize: "14px",
      textColor: "#0f172a",
      numberCircleBg: "#22c55e",
      numberTextColor: "#ffffff",
      bold: false,
      items: [
        { text: "Train hard." },
        { text: "Invite friends." },
        { text: "Run marathon." },
      ],
    },
  },

  // 5. Block Quote
  {
    type: "block-quote",
    name: "Block Quote",
    category: "Content",
    icon: "Quote",
    description: "Stylish pull quote with optional quotation mark",
    defaultConfig: {
      quoteText: "Design is how it works.",
      authorName: "Steve Jobs",
      fontSize: "32px",
      fontFamily: "Georgia, serif",
      italic: true,
      showQuoteIcon: true,
      textColor: "#0f172a",
      bgColor: "#f8fafc",
    },
  },

  // 6. Call to Action (button)
  {
    type: "cta-button",
    name: "Call to Action",
    category: "Content",
    icon: "MousePointerClick",
    description: "Centered CTA button with customizable styles",
    defaultConfig: {
      buttonLabel: "Click Me",
      destinationLink: "#",
      visualStyle: "solid",
      alignment: "center",
      primaryColor: "#3b82f6",
      textColor: "#ffffff",
    },
  },

  // 7. Card - Icons Style
  {
    type: "card-icons",
    name: "Card – Icons Style",
    category: "Content",
    icon: "LayoutGrid",
    description: "Icon cards grid (uses Lucide icons)",
    defaultConfig: {
      sectionTitle: "Values",
      columns: 3,
      iconColor: "#3b82f6",
      cards: [
        { icon: "Zap", title: "Innovation", description: "Description goes here." },
        { icon: "Shield", title: "Security", description: "Description goes here." },
        { icon: "Heart", title: "Care", description: "Description goes here." },
      ],
    },
  },

  // 8. Custom Header Code
  {
    type: "custom-header-code",
    name: "Custom Header Code",
    category: "Analytics",
    icon: "Code2",
    description: "Inject code into the page <head>",
    defaultConfig: {
      code: "",
    },
  },

  // 9. Custom HTML
  {
    type: "custom-html",
    name: "Custom HTML",
    category: "Content",
    icon: "Code",
    description: "Full-width custom HTML block",
    defaultConfig: {
      code: "<div class=\"p-8 bg-blue-600 rounded-2xl text-white text-center\">Custom HTML</div>",
    },
  },

  // 10. Embed Video
  {
    type: "embed-video",
    name: "Embed Video",
    category: "Media",
    icon: "Youtube",
    description: "YouTube or iframe video embed",
    defaultConfig: {
      youtubeUrl: "https://www.youtube.com/watch?v=21CEOlBq2YI",
      iframeCode: "",
    },
  },

  // 11. FAQ Accordion
  {
    type: "faq-accordion",
    name: "FAQ Accordion",
    category: "Content",
    icon: "HelpCircle",
    description: "Accordion-style FAQ section",
    defaultConfig: {
      sectionTitle: "FAQ",
      bgColor: "#ffffff",
      faqs: [
        { question: "Question", answer: "Answer" },
      ],
    },
  },

  // 12. Featured Text Grid
  {
    type: "featured-text-grid",
    name: "Featured Text Grid",
    category: "Text",
    icon: "PanelLeft",
    description: "Large hero text left, description right",
    defaultConfig: {
      leftHeroText: "Heading",
      rightDescription: "Details",
      textColor: "#0f172a",
      bgColor: "#f8fafc",
    },
  },

  // 13. Footer Love Plain
  {
    type: "footer-plain",
    name: "Footer ❤️ Love Plain",
    category: "Footer",
    icon: "Heart",
    description: "Simple plain footer with red heart decoration",
    defaultConfig: {
      copyrightText: "© 2024 Your Site",
      alignment: "center",
      showHeart: true,
      heartText: "Made with love in Boulder, CO",
      bgColor: "#ffffff",
      textColor: "#64748b",
    },
  },

  // 14. Footer w/ Columns
  {
    type: "footer-with-columns",
    name: "Footer w/ Columns",
    category: "Footer",
    icon: "Columns3",
    description: "Multi-column footer with optional social icons",
    defaultConfig: {
      bgColor: "#0f172a",
      textColor: "#94a3b8",
      columns: [
        {
          heading: "Links",
          links: [{ label: "Home", href: "#" }],
        },
      ],
      socials: [],
    },
  },

  // 15. Full Width Callout
  {
    type: "full-width-callout",
    name: "Full Width Callout",
    category: "Content",
    icon: "Megaphone",
    description: "Full-width banner with text left and button right",
    defaultConfig: {
      calloutText: "Your moment to shine.",
      buttonText: "Start",
      buttonLink: "#",
      textColor: "#ffffff",
      bgColor: "#3b82f6",
      buttonBg: "#22c55e",
      buttonTextColor: "#ffffff",
    },
  },

  // 16. Google AdSense
  {
    type: "google-adsense",
    name: "Google AdSense",
    category: "Monetization",
    icon: "DollarSign",
    description: "Google AdSense code injection",
    defaultConfig: {
      code: "",
    },
  },

  // 17. Google Analytics
  {
    type: "google-analytics",
    name: "Google Analytics",
    category: "Analytics",
    icon: "BarChart2",
    description: "Google Analytics tracking code",
    defaultConfig: {
      code: "",
    },
  },

  // 18. Hero Image
  {
    type: "hero-image",
    name: "Hero Image",
    category: "Media",
    icon: "ImagePlay",
    description: "Full-width hero with overlay and text",
    defaultConfig: {
      heroImageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1920",
      heroTitle: "Transform Your Vision",
      subtitle: "",
      imageSize: "1920x1080",
      overlayDarken: 0.6,
    },
  },

  // 19. Hero Text
  {
    type: "hero-text",
    name: "Hero Text",
    category: "Text",
    icon: "Type",
    description: "Hero text section without image",
    defaultConfig: {
      headlineText: "Modern Design",
      subHeadline: "Launch your idea.",
      textAlignment: "center",
      textColor: "#0f172a",
    },
  },

  // 20. Image (full / 2-col / 3-col)
  {
    type: "image-block",
    name: "Image",
    category: "Media",
    icon: "Image",
    description: "Full width, 2-column, or 3-column image layout",
    defaultConfig: {
      layout: "full",
      imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80",
      imageUrl2: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&q=80",
      imageUrl3: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80",
      alt1: "Image 1",
      alt2: "Image 2",
      alt3: "Image 3",
      alignment: "center",
      bgColor: "#ffffff",
    },
  },

  // Image + Text
  {
    type: "image-text",
    name: "Image + Text",
    category: "Media",
    icon: "Layout",
    description: "Two columns — one image, one text side by side",
    defaultConfig: {
      imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80",
      imageAlt: "Image",
      imageSide: "left",
      headline: "Your Headline Here",
      body: "Add your description text here. This is a great block for showcasing a product, service, or key point with supporting imagery.",
      ctaText: "Learn More",
      ctaHref: "#",
      bgColor: "#ffffff",
      textColor: "#111318",
      accentColor: "#00D4AA",
    },
  },

  // 21. My Feed
  {
    type: "my-feed",
    name: "My Feed",
    category: "Content",
    icon: "Rss",
    description: "Embed feeds from various platforms",
    defaultConfig: {
      feedTitle: "Feed",
      bgColor: "#ffffff",
      channels: [
        { type: "RSS / Blog Feed", name: "Updates", embedCode: "" },
      ],
    },
  },

  // 22. My Stream
  {
    type: "my-stream",
    name: "My Stream",
    category: "Media",
    icon: "Radio",
    description: "Live radio stream player (RadioJar or direct URL)",
    defaultConfig: {
      stationName: "Live Radio",
      radiojarStreamName: "",
      playerAccentColor: "#3b82f6",
      sectionBgColor: "#f8fafc",
      playerBgColor: "#1e293b",
      stationNameColor: "#ffffff",
    },
  },

  // 23. Other Analytics
  {
    type: "other-analytics",
    name: "Other Analytics",
    category: "Analytics",
    icon: "Activity",
    description: "Custom analytics / tracking code",
    defaultConfig: {
      code: "",
    },
  },

  // 24. Picture Gallery
  {
    type: "picture-gallery",
    name: "Picture Gallery",
    category: "Media",
    icon: "Images",
    description: "Photo gallery with up to 4 columns",
    defaultConfig: {
      galleryHeading: "Gallery",
      columns: 3,
      bgColor: "#ffffff",
      photos: [
        { url: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800", caption: "" },
      ],
    },
  },

  // 25. Pricing Table
  {
    type: "pricing-table",
    name: "Pricing Table",
    category: "Monetization",
    icon: "Table",
    description: "Beautiful pricing plans table",
    defaultConfig: {
      sectionTitle: "Pricing",
      subtitle: "",
      bgColor: "#f8fafc",
      plans: [
        {
          name: "Pro",
          price: "99",
          features: ["All Access"],
          isPopular: false,
        },
      ],
    },
  },

  // 26. Regular Text
  {
    type: "regular-text",
    name: "Regular Text",
    category: "Text",
    icon: "AlignLeft",
    description: "Regular text with optional H2 heading",
    defaultConfig: {
      headline: "",
      bodyContent: "Content goes here.",
      alignment: "left",
      listStyle: "none",
      textColor: "#475569",
    },
  },

  // 27. Share This Page
  {
    type: "share-this-page",
    name: "Share This Page",
    category: "Content",
    icon: "Share2",
    description: "Social sharing widget",
    defaultConfig: {
      widgetTitle: "Share",
      alignment: "center",
      channels: ["twitter", "facebook", "whatsapp", "email", "linkedin", "copylink"],
      widgetBg: "#f8fafc",
    },
  },

  // 28. Site Nav Menu
  {
    type: "site-nav-menu",
    name: "Site Nav Menu",
    category: "Navigation",
    icon: "Navigation",
    description: "Full-featured site navigation menu",
    defaultConfig: {
      sticky: true,
      logoType: "text",
      logoText: "BRAND",
      logoLinkUrl: "index.html",
      bgColor: "#ffffff",
      textColor: "#0f172a",
    },
  },

  // 29. Social Links
  {
    type: "social-links",
    name: "Social Links",
    category: "Content",
    icon: "Share",
    description: "Block of social media links",
    defaultConfig: {
      twitterUrl: "#",
      facebookUrl: "#",
      instagramUrl: "#",
      linkedinUrl: "#",
      tiktokUrl: "#",
      alignment: "center",
    },
  },

  // 30. Team Members
  {
    type: "team-members",
    name: "Team Members",
    category: "Content",
    icon: "Users",
    description: "Staff/team member cards",
    defaultConfig: {
      sectionTitle: "Team",
      sectionBg: "#ffffff",
      members: [
        {
          name: "Dev",
          imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400",
          bio: "Bio goes here",
        },
      ],
    },
  },

  // 31. Testimonials
  {
    type: "testimonials-block",
    name: "Testimonials",
    category: "Content",
    icon: "MessageSquare",
    description: "Customer testimonials with optional avatars",
    defaultConfig: {
      sectionTitle: "Reviews",
      testimonials: [
        { quote: "Great member", author: "User", avatarUrl: "" },
      ],
    },
  },

  // 32. Text Columns
  {
    type: "text-columns",
    name: "Text Columns",
    category: "Text",
    icon: "Columns",
    description: "Regular text in up to 4 columns",
    defaultConfig: {
      columnLayout: "2",
      columns: [
        { content: "Col 1" },
        { content: "Col 2" },
      ],
    },
  },

  // 33. Video Gallery (Rows Style)
  {
    type: "video-gallery-rows",
    name: "Video Gallery (Rows)",
    category: "Media",
    icon: "Film",
    description: "Netflix-style rows of videos",
    defaultConfig: {
      sectionHeading: "Videos",
      bgColor: "#0f172a",
      rows: [
        {
          category: "Start",
          videos: [
            { embedCode: "<iframe width=\"560\" height=\"315\" src=\"https://www.youtube.com/embed/dQw4w9WgXcQ\"></iframe>", description: "Short Description" },
          ],
        },
      ],
    },
  },

  // 34. Web Feature Cards
  {
    type: "web-feature-cards",
    name: "Web Feature Cards",
    category: "Content",
    icon: "CreditCard",
    description: "Feature cards with images",
    defaultConfig: {
      sectionTitle: "Features",
      columns: 2,
      bgColor: "#f8fafc",
      cards: [
        { imageUrl: "", title: "Feature", description: "Description" },
      ],
    },
  },

  // Footer Terms
  {
    type: "footer-terms",
    name: "Footer Terms",
    category: "Footer",
    icon: "Scale",
    description: "Made with love tagline left, Terms/Privacy/Contact links right",
    defaultConfig: {
      madeWithText: "Made with love in Boulder, Colorado",
      termsLabel: "Terms",
      termsHref: "#",
      privacyLabel: "Privacy",
      privacyHref: "#",
      contactLabel: "Contact Us",
      contactHref: "#",
      bgColor: "#111318",
      textColor: "#9ca3af",
      accentColor: "#00D4AA",
    },
  },

  // 35. Website SEO Settings
  {
    type: "website-seo",
    name: "Website SEO Settings",
    category: "Analytics",
    icon: "Search",
    description: "Page SEO title, description and slug settings",
    defaultConfig: {
      internalName: "Home",
      urlSlug: "index",
      seoTitle: "Home",
      seoDescription: "Welcome to my website",
    },
  },

  // ── Players ────────────────────────────────────────────────────────────────

  // RadioJar Embed
  {
    type: "radiojar-player",
    name: "RadioJar Embed",
    category: "Players",
    icon: "Radio",
    description: "Embed your RadioJar player using the iframe code from your RadioJar dashboard",
    defaultConfig: {
      iframeCode: "",
      sectionBgColor: "#ffffff",
    },
  },

  // Aiir Player Embed
  {
    type: "aiir-player",
    name: "Aiir Player",
    category: "Players",
    icon: "Radio",
    description: "Embed your Aiir.com radio player using their provided iframe code",
    defaultConfig: {
      iframeCode: "",
      sectionBgColor: "#ffffff",
    },
  },

  // Live365 Player Embed
  {
    type: "live365-player",
    name: "Live365 Player",
    category: "Players",
    icon: "Radio",
    description: "Embed your Live365 radio player using their provided iframe code",
    defaultConfig: {
      iframeCode: "",
      sectionBgColor: "#ffffff",
    },
  },

  // Radio Kingo Player Embed
  {
    type: "radiokingo-player",
    name: "Radio Kingo Player",
    category: "Players",
    icon: "Radio",
    description: "Embed your Radio Kingo player using their provided iframe code",
    defaultConfig: {
      iframeCode: "",
      sectionBgColor: "#ffffff",
    },
  },

  // Zeno.fm Player Embed
  {
    type: "zenofm-player",
    name: "Zeno.fm Player",
    category: "Players",
    icon: "Radio",
    description: "Embed your Zeno.fm radio player using their provided iframe code",
    defaultConfig: {
      iframeCode: "",
      sectionBgColor: "#ffffff",
    },
  },

  // Other Radio Player Embed
  {
    type: "other-radio-player",
    name: "Other Radio Player",
    category: "Players",
    icon: "Radio",
    description: "Embed any radio player using a custom iframe embed code",
    defaultConfig: {
      iframeCode: "",
      sectionBgColor: "#ffffff",
    },
  },
];

export const BLOCK_CATEGORIES: BlockCategory[] = [
  "Navigation",
  "Content",
  "Text",
  "Forms",
  "Media",
  "Monetization",
  "Analytics",
  "Footer",
  "Players",
];

export function getBlockDefinition(type: string): BlockDefinition | undefined {
  return BLOCK_DEFINITIONS.find((b) => b.type === type);
}
