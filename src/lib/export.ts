import { Project, Page, BlockInstance } from "@/types/builder";

function renderBlock(block: BlockInstance): string {
  const c = block.config as Record<string, unknown>;

  switch (block.type) {
    case "nav-centered":
      return `
<nav style="background:${c.bgColor};padding:0 32px;border-bottom:1px solid rgba(255,255,255,0.1);position:sticky;top:0;z-index:999;">
  <div style="display:flex;align-items:center;justify-content:space-between;height:60px;">
    <div style="font-weight:800;font-size:1.4rem;color:${c.textColor};white-space:nowrap;">${c.logo}</div>
    <ul id="nav-links-${block.id}" style="list-style:none;display:flex;gap:24px;margin:0;padding:0;align-items:center">
      ${((c.links as {label:string;href:string}[]) || []).map((l) => `<li><a href="${l.href}" style="color:${c.textColor};text-decoration:none;opacity:0.8;font-size:0.95rem;">${l.label}</a></li>`).join("")}
    </ul>
    <button id="nav-toggle-${block.id}" onclick="(function(){var m=document.getElementById('nav-mobile-${block.id}');m.style.display=m.style.display==='flex'?'none':'flex';})()" style="display:none;background:none;border:none;cursor:pointer;padding:4px;color:${c.textColor};">
      <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
    </button>
  </div>
  <div id="nav-mobile-${block.id}" style="display:none;flex-direction:column;padding:12px 0 16px;border-top:1px solid rgba(255,255,255,0.1);">
    ${((c.links as {label:string;href:string}[]) || []).map((l) => `<a href="${l.href}" style="color:${c.textColor};text-decoration:none;opacity:0.85;padding:10px 4px;font-size:1rem;">${l.label}</a>`).join("")}
  </div>
</nav>
<style>
  @media (max-width: 768px) {
    #nav-links-${block.id} { display: none !important; }
    #nav-toggle-${block.id} { display: block !important; }
  }
</style>`;

    case "hero-split":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto;display:flex;gap:64px;align-items:center;">
    <div style="flex:1">
      <h1 style="font-size:3rem;font-weight:800;color:${c.textColor};line-height:1.15;margin:0 0 16px">${c.headline}</h1>
      <p style="font-size:1.125rem;color:${c.textColor};opacity:0.7;margin:0 0 32px">${c.subheadline}</p>
      <a href="${c.ctaHref}" style="background:#00D4AA;color:#111318;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;font-size:1rem;">${c.ctaText}</a>
    </div>
    <div style="flex:1"><img src="${c.imageUrl}" alt="Hero" style="width:100%;border-radius:12px;object-fit:cover;"></div>
  </div>
</section>`;

    case "hero-centered":
      return `
<section style="background:${c.bgColor};padding:100px 32px;text-align:center;">
  <div style="max-width:700px;margin:0 auto">
    <h1 style="font-size:3.5rem;font-weight:800;color:${c.textColor};line-height:1.1;margin:0 0 20px">${c.headline}</h1>
    <p style="font-size:1.2rem;color:${c.textColor};opacity:0.7;margin:0 0 40px">${c.subheadline}</p>
    <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
      <a href="${c.ctaHref}" style="background:${c.accentColor};color:#111318;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;">${c.ctaText}</a>
      <a href="${c.ctaSecondaryHref}" style="border:2px solid ${c.accentColor};color:${c.accentColor};padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;">${c.ctaSecondaryText}</a>
    </div>
  </div>
</section>`;

    case "features-grid":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    <h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 48px">${c.headline}</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:32px">
      ${((c.features as {icon:string;title:string;description:string}[]) || []).map((f) => `
      <div style="padding:32px;background:white;border-radius:12px;border:1px solid #e5e7eb">
        <div style="font-size:2rem;margin-bottom:16px">⚡</div>
        <h3 style="font-size:1.25rem;font-weight:700;color:${c.textColor};margin:0 0 8px">${f.title}</h3>
        <p style="color:${c.textColor};opacity:0.7;margin:0">${f.description}</p>
      </div>`).join("")}
    </div>
  </div>
</section>`;

    case "text-block":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:800px;margin:0 auto;text-align:${c.alignment}">
    <h2 style="font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 24px">${c.title}</h2>
    <p style="font-size:1.125rem;color:${c.textColor};opacity:0.8;line-height:1.8;margin:0">${c.body}</p>
  </div>
</section>`;

    case "two-column":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:64px">
    <div>
      <h3 style="font-size:1.5rem;font-weight:700;color:${c.textColor};margin:0 0 16px">${c.leftTitle}</h3>
      <p style="color:${c.textColor};opacity:0.7;line-height:1.7;margin:0">${c.leftBody}</p>
    </div>
    <div>
      <h3 style="font-size:1.5rem;font-weight:700;color:${c.textColor};margin:0 0 16px">${c.rightTitle}</h3>
      <p style="color:${c.textColor};opacity:0.7;line-height:1.7;margin:0">${c.rightBody}</p>
    </div>
  </div>
</section>`;

    case "testimonials":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    <h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 48px">${c.headline}</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:32px">
      ${((c.testimonials as {quote:string;author:string;role:string}[]) || []).map((t) => `
      <div style="padding:32px;background:white;border-radius:12px;border:1px solid #e5e7eb">
        <p style="font-style:italic;color:${c.textColor};margin:0 0 16px">"${t.quote}"</p>
        <div style="font-weight:700;color:${c.textColor}">${t.author}</div>
        <div style="color:${c.textColor};opacity:0.6;font-size:0.875rem">${t.role}</div>
      </div>`).join("")}
    </div>
  </div>
</section>`;

    case "cta-banner":
      return `
<section id="block-${block.id}" style="background:${c.bgColor};padding:80px 32px;text-align:center;">
  <h2 style="font-size:2.5rem;font-weight:800;color:${c.textColor};margin:0 0 16px">${c.headline}</h2>
  <p style="font-size:1.125rem;color:${c.textColor};opacity:0.8;margin:0 0 32px">${c.subheadline}</p>
  <a href="${c.ctaHref || "#"}" style="background:${c.textColor};color:${c.bgColor};padding:16px 40px;border-radius:8px;text-decoration:none;font-weight:700;font-size:1.125rem;">${c.ctaText}</a>
</section>`;

    case "pricing":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    <h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 48px">${c.headline}</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
      ${((c.plans as {name:string;price:string;period:string;features:string[];cta:string;highlighted:boolean}[]) || []).map((plan) => `
      <div style="padding:40px 32px;background:${plan.highlighted ? c.accentColor : 'white'};border-radius:12px;border:${plan.highlighted ? 'none' : '1px solid #e5e7eb'};text-align:center">
        <div style="font-size:1rem;font-weight:600;color:${plan.highlighted ? '#111318' : c.textColor};margin-bottom:8px">${plan.name}</div>
        <div style="font-size:3rem;font-weight:800;color:${plan.highlighted ? '#111318' : c.textColor}">${plan.price}<span style="font-size:1rem;opacity:0.6">${plan.period}</span></div>
        <ul style="list-style:none;padding:0;margin:24px 0;text-align:left">
          ${plan.features.map((f) => `<li style="padding:6px 0;color:${plan.highlighted ? '#111318' : c.textColor};opacity:0.8">✓ ${f}</li>`).join("")}
        </ul>
        <a href="#" style="display:block;background:${plan.highlighted ? '#111318' : c.accentColor};color:${plan.highlighted ? 'white' : '#111318'};padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700;">${plan.cta}</a>
      </div>`).join("")}
    </div>
  </div>
</section>`;

    case "stats":
      return `
<section style="background:${c.bgColor};padding:64px 32px;">
  <div style="max-width:900px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);text-align:center;gap:32px">
    ${((c.stats as {value:string;label:string}[]) || []).map((s) => `
    <div>
      <div style="font-size:2.5rem;font-weight:800;color:${c.accentColor}">${s.value}</div>
      <div style="font-size:0.875rem;color:${c.textColor};opacity:0.6;text-transform:uppercase;letter-spacing:0.1em">${s.label}</div>
    </div>`).join("")}
  </div>
</section>`;

    case "newsletter":
      if ((c.newsletterMode as string) === "embed") {
        return `
<section style="background:${c.bgColor};padding:80px 32px;text-align:center;">
  <div style="max-width:600px;margin:0 auto">
    ${c.embedCode || "<!-- Add embed code in the editor -->"}
  </div>
</section>`;
      }
      return `
<section style="background:${c.bgColor};padding:80px 32px;text-align:center;">
  <h2 style="font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 12px">${c.headline}</h2>
  <p style="font-size:1.125rem;color:${c.textColor};opacity:0.7;margin:0 0 32px">${c.subheadline}</p>
  <form style="display:flex;gap:12px;max-width:480px;margin:0 auto">
    <input type="email" placeholder="${c.placeholder}" style="flex:1;padding:12px 16px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.1);color:${c.textColor};">
    <button type="submit" style="background:${c.accentColor};color:#111318;padding:12px 24px;border-radius:8px;border:none;font-weight:700;cursor:pointer;">${c.ctaText}</button>
  </form>
</section>`;

    case "footer-simple":
      return `
<footer style="background:${c.bgColor};padding:32px;text-align:center;border-top:1px solid rgba(255,255,255,0.1);">
  <div style="display:flex;align-items:center;justify-content:center;gap:24px;flex-wrap:wrap">
    <span style="color:${c.textColor}">© ${c.year} ${c.companyName}. All rights reserved.</span>
    ${((c.links as {label:string;href:string}[]) || []).map((l) => `<a href="${l.href}" style="color:${c.textColor};text-decoration:none;opacity:0.7;">${l.label}</a>`).join("")}
  </div>
</footer>`;

    case "footer-columns":
      return `
<footer style="background:${c.bgColor};padding:64px 32px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    <div style="display:grid;grid-template-columns:2fr repeat(3,1fr);gap:48px;margin-bottom:48px">
      <div>
        <div style="font-size:1.5rem;font-weight:800;color:white;margin-bottom:12px">${c.logo}</div>
        <p style="color:${c.textColor};line-height:1.6;margin:0">${c.tagline}</p>
      </div>
      ${((c.columns as {heading:string;links:{label:string;href:string}[]}[]) || []).map((col) => `
      <div>
        <h4 style="font-weight:700;color:white;margin:0 0 16px;font-size:0.875rem;text-transform:uppercase;letter-spacing:0.1em">${col.heading}</h4>
        <ul style="list-style:none;padding:0;margin:0">
          ${col.links.map((l) => `<li style="margin-bottom:8px"><a href="${l.href}" style="color:${c.textColor};text-decoration:none;opacity:0.7;">${l.label}</a></li>`).join("")}
        </ul>
      </div>`).join("")}
    </div>
    <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:24px;color:${c.textColor};font-size:0.875rem">
      © ${new Date().getFullYear()} ${c.logo}. All rights reserved.
    </div>
  </div>
</footer>`;

    case "image-full":
      return `
<div style="width:100%;overflow:hidden;line-height:0;">
  <img src="${c.imageUrl}" alt="${c.altText}" style="width:100%;height:${c.height};object-fit:cover;display:block;">
  ${c.caption ? `<p style="text-align:center;padding:8px;background:#f9fafb;color:#6b7280;font-size:0.875rem">${c.caption}</p>` : ""}
</div>`;

    case "image-gallery":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.headline ? `<h2 style="text-align:center;font-size:2rem;font-weight:800;margin:0 0 48px">${c.headline}</h2>` : ""}
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
      ${((c.images as {url:string;alt:string}[]) || []).map((img) => `<img src="${img.url}" alt="${img.alt}" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;">`).join("")}
    </div>
  </div>
</section>`;

    case "blog-grid":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    <h2 style="font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 48px">${c.headline}</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:32px">
      ${((c.posts as {title:string;date:string;excerpt:string;imageUrl:string;href:string}[]) || []).map((post) => `
      <a href="${post.href}" style="text-decoration:none;display:block;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb">
        <img src="${post.imageUrl}" alt="${post.title}" style="width:100%;height:200px;object-fit:cover;">
        <div style="padding:24px">
          <div style="font-size:0.75rem;color:#9ca3af;margin-bottom:8px">${post.date}</div>
          <h3 style="font-size:1.125rem;font-weight:700;color:${c.textColor};margin:0 0 8px">${post.title}</h3>
          <p style="color:${c.textColor};opacity:0.7;font-size:0.875rem;margin:0">${post.excerpt}</p>
        </div>
      </a>`).join("")}
    </div>
  </div>
</section>`;

    case "team":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    <h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 48px">${c.headline}</h2>
    <div style="display:flex;gap:32px;justify-content:center;flex-wrap:wrap">
      ${((c.members as {name:string;role:string;imageUrl:string}[]) || []).map((m) => `
      <div style="text-align:center">
        <img src="${m.imageUrl}" alt="${m.name}" style="width:120px;height:120px;border-radius:50%;object-fit:cover;margin-bottom:16px;">
        <div style="font-weight:700;color:${c.textColor}">${m.name}</div>
        <div style="color:${c.textColor};opacity:0.6;font-size:0.875rem">${m.role}</div>
      </div>`).join("")}
    </div>
  </div>
</section>`;

    case "faq":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:800px;margin:0 auto">
    <h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 48px">${c.headline}</h2>
    <div style="display:flex;flex-direction:column;gap:24px">
      ${((c.faqs as {question:string;answer:string}[]) || []).map((f) => `
      <div style="padding:24px;background:${c.bgColor === '#ffffff' ? '#f9fafb' : 'rgba(255,255,255,0.05)'};border-radius:12px;border:1px solid #e5e7eb">
        <h3 style="font-size:1.125rem;font-weight:700;color:${c.textColor};margin:0 0 8px">${f.question}</h3>
        <p style="color:${c.textColor};opacity:0.7;margin:0">${f.answer}</p>
      </div>`).join("")}
    </div>
  </div>
</section>`;

    case "contact-form":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:600px;margin:0 auto">
    <h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 12px">${c.headline}</h2>
    <p style="text-align:center;color:${c.textColor};opacity:0.7;margin:0 0 40px">${c.subheadline}</p>
    <form style="display:flex;flex-direction:column;gap:16px">
      <input type="text" placeholder="Your Name" style="padding:12px 16px;border:1px solid #e5e7eb;border-radius:8px;font-size:1rem;">
      <input type="email" placeholder="Your Email" style="padding:12px 16px;border:1px solid #e5e7eb;border-radius:8px;font-size:1rem;">
      <textarea rows="5" placeholder="Your Message" style="padding:12px 16px;border:1px solid #e5e7eb;border-radius:8px;font-size:1rem;resize:vertical;"></textarea>
      <button type="submit" style="background:${c.accentColor};color:#111318;padding:14px;border-radius:8px;border:none;font-weight:700;font-size:1rem;cursor:pointer;">Send Message</button>
    </form>
  </div>
</section>`;

    case "divider":
      return `<div style="background:${c.bgColor};padding:${c.spacing === 'sm' ? '16px' : c.spacing === 'lg' ? '48px' : '32px'} 0">
  <hr style="border:none;border-top:1px solid ${c.lineColor};max-width:1100px;margin:0 auto;">
</div>`;

    case "social-proof":
      return `
<section style="background:${c.bgColor};padding:64px 32px;text-align:center;">
  <div style="font-size:3rem;color:${c.accentColor};margin-bottom:8px">★★★★★</div>
  <div style="font-size:2rem;font-weight:800;color:${c.textColor};margin-bottom:4px">${c.rating}/5</div>
  <div style="color:${c.textColor};opacity:0.6;margin-bottom:16px">from ${c.reviewCount} reviews</div>
  <h3 style="font-size:1.25rem;font-weight:700;color:${c.textColor};margin:0">${c.headline}</h3>
</section>`;

    case "logo-bar":
      return `
<section style="background:${c.bgColor};padding:48px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.headline ? `<p style="text-align:center;color:${c.textColor};text-transform:uppercase;letter-spacing:0.1em;font-size:0.75rem;margin-bottom:32px">${c.headline}</p>` : ""}
    <div style="display:flex;gap:48px;justify-content:center;align-items:center;flex-wrap:wrap">
      ${((c.logos as {name:string;imageUrl?:string}[]) || []).map((l) => l.imageUrl ? `<img src="${l.imageUrl}" alt="${l.name}" style="height:40px;max-width:120px;object-fit:contain;opacity:0.6;filter:grayscale(100%)">` : `<div style="font-weight:700;font-size:1.125rem;color:${c.textColor};opacity:0.5;">${l.name}</div>`).join("")}
    </div>
  </div>
</section>`;

    case "countdown":
      return `
<section style="background:${c.bgColor};padding:80px 32px;text-align:center;">
  <h2 style="font-size:2.5rem;font-weight:800;color:${c.textColor};margin:0 0 8px">${c.headline}</h2>
  <p style="color:${c.textColor};opacity:0.7;margin:0 0 48px">${c.subheadline}</p>
  <div style="display:flex;gap:32px;justify-content:center">
    <div style="text-align:center"><div style="font-size:3rem;font-weight:800;color:${c.accentColor}">00</div><div style="color:${c.textColor};opacity:0.6;font-size:0.75rem;text-transform:uppercase">Days</div></div>
    <div style="text-align:center"><div style="font-size:3rem;font-weight:800;color:${c.accentColor}">00</div><div style="color:${c.textColor};opacity:0.6;font-size:0.75rem;text-transform:uppercase">Hours</div></div>
    <div style="text-align:center"><div style="font-size:3rem;font-weight:800;color:${c.accentColor}">00</div><div style="color:${c.textColor};opacity:0.6;font-size:0.75rem;text-transform:uppercase">Minutes</div></div>
    <div style="text-align:center"><div style="font-size:3rem;font-weight:800;color:${c.accentColor}">00</div><div style="color:${c.textColor};opacity:0.6;font-size:0.75rem;text-transform:uppercase">Seconds</div></div>
  </div>
</section>`;

    case "buy-button":
      return `
<section style="background:${c.bgColor};padding:80px 32px;text-align:center;">
  <div style="max-width:480px;margin:0 auto;padding:48px;border:1px solid #e5e7eb;border-radius:16px">
    <h2 style="font-size:1.75rem;font-weight:800;color:${c.textColor};margin:0 0 8px">${c.productName}</h2>
    <div style="font-size:3rem;font-weight:800;color:${c.accentColor};margin:16px 0">${c.price}</div>
    <p style="color:${c.textColor};opacity:0.7;margin:0 0 32px">${c.description}</p>
    <a href="${c.ctaHref}" style="display:block;background:${c.accentColor};color:#111318;padding:16px 32px;border-radius:8px;text-decoration:none;font-weight:700;font-size:1.125rem;">${c.ctaText}</a>
  </div>
</section>`;

    case "video-embed":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:900px;margin:0 auto">
    ${c.headline ? `<h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 40px">${c.headline}</h2>` : ""}
    <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px">
      <iframe src="${c.videoUrl}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe>
    </div>
  </div>
</section>`;

    case "map-embed":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.headline ? `<h2 style="font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 32px">${c.headline}</h2>` : ""}
    <div style="border-radius:12px;overflow:hidden;height:${c.height||400}px">
      <iframe src="${c.mapUrl}" style="width:100%;height:100%;border:0;" allowfullscreen loading="lazy"></iframe>
    </div>
  </div>
</section>`;

    case "before-after":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:900px;margin:0 auto">
    <h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 48px">${c.headline}</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px">
      <div style="padding:32px;border-radius:12px;border:2px solid #ef4444;background:rgba(239,68,68,0.05)">
        <div style="font-weight:700;color:#ef4444;margin-bottom:12px;display:flex;align-items:center;gap:8px">✗ ${c.beforeLabel}</div>
        <p style="color:${c.textColor};opacity:0.8;margin:0">${c.beforeText}</p>
      </div>
      <div style="padding:32px;border-radius:12px;border:2px solid ${c.accentColor};background:rgba(0,212,170,0.05)">
        <div style="font-weight:700;color:${c.accentColor};margin-bottom:12px;display:flex;align-items:center;gap:8px">✓ ${c.afterLabel}</div>
        <p style="color:${c.textColor};opacity:0.8;margin:0">${c.afterText}</p>
      </div>
    </div>
  </div>
</section>`;

    case "cookie-consent":
      return `
<div id="cookie-consent-bar" style="position:fixed;bottom:0;left:0;right:0;background:${c.bgColor};padding:16px 32px;display:flex;align-items:center;justify-content:space-between;gap:16px;z-index:9999;box-shadow:0 -4px 24px rgba(0,0,0,0.3);">
  <p style="color:${c.textColor};margin:0;flex:1">${c.message}</p>
  <div style="display:flex;gap:12px">
    <button onclick="document.getElementById('cookie-consent-bar').style.display='none';localStorage.setItem('cookieConsent','accepted')" style="background:${c.accentColor};color:#111318;padding:8px 20px;border-radius:6px;border:none;font-weight:700;cursor:pointer;">${c.acceptText}</button>
    <button onclick="document.getElementById('cookie-consent-bar').style.display='none';localStorage.setItem('cookieConsent','declined')" style="background:transparent;color:${c.textColor};padding:8px 20px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);cursor:pointer;">${c.declineText}</button>
  </div>
</div>
<script>if(localStorage.getItem('cookieConsent')){document.getElementById('cookie-consent-bar').style.display='none';}<\/script>`;

    case "footer-social": {
      const fsSocials = (c.socials as {platform:string;icon?:string;href:string}[]) || [];
      const fsAccent = (c.accentColor as string) || "#00D4AA";
      const fsIconColor = (c.iconColor as string) || "#ffffff";
      const fsAlignment = (c.alignment as string) || "left";
      const fsFlexDir = fsAlignment === "center" ? "column" : "row";
      const fsJustify = fsAlignment === "center" ? "center" : fsAlignment === "right" ? "flex-end" : "flex-start";
      const fsTextAlign = fsAlignment;
      // SVG paths for popular platforms
      const socialSvgPaths: Record<string,string> = {
        Facebook: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
        Twitter: "M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z",
        Instagram: "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z",
        Linkedin: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
        YouTube: "M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98l6.33 3.02-6.33 3.02z",
        TikTok: "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.35 6.35 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.79 1.53V6.78a4.85 4.85 0 0 1-1.02-.09z",
        GitHub: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22",
        Pinterest: "M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.787 1.228-5.207 1.228-5.207s-.314-.627-.314-1.555c0-1.458.847-2.548 1.9-2.548.896 0 1.331.673 1.331 1.48 0 .901-.574 2.252-.872 3.505-.248 1.046.523 1.898 1.551 1.898 1.861 0 3.296-1.962 3.296-4.794 0-2.507-1.803-4.259-4.376-4.259-2.979 0-4.731 2.234-4.731 4.543 0 .899.346 1.86.778 2.387.086.104.098.195.073.301-.079.33-.256 1.046-.29 1.192-.047.192-.156.233-.36.14-1.35-.629-2.195-2.602-2.195-4.19 0-3.411 2.479-6.547 7.146-6.547 3.752 0 6.672 2.674 6.672 6.244 0 3.724-2.348 6.717-5.607 6.717-1.096 0-2.126-.57-2.479-1.241l-.674 2.514c-.244.938-.902 2.113-1.345 2.829C10.695 21.916 11.34 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2z",
      };
      const socialIcons = fsSocials.map(s => {
        const key = s.icon || s.platform || "";
        const svgPath = socialSvgPaths[key] || socialSvgPaths[s.platform || ""] || null;
        const isFilled = ["YouTube","TikTok"].includes(key) || ["YouTube","TikTok"].includes(s.platform||"");
        const svgContent = svgPath
          ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="${isFilled ? "currentColor" : "none"}" stroke="${isFilled ? "none" : "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${svgPath}"/></svg>`
          : `<span style="font-size:0.8rem">${s.platform}</span>`;
        return `<a href="${s.href}" title="${s.platform}" style="display:inline-flex;align-items:center;color:${fsIconColor};opacity:0.85;text-decoration:none;">${svgContent}</a>`;
      }).join("");
      return `
<footer style="background:${c.bgColor};padding:24px 32px;border-top:1px solid rgba(255,255,255,0.1);">
  <div style="max-width:1100px;margin:0 auto;display:flex;flex-direction:${fsFlexDir};align-items:center;justify-content:${fsAlignment === "center" ? "center" : "space-between"};flex-wrap:wrap;gap:16px;text-align:${fsTextAlign};">
    <div style="display:flex;flex-direction:column;gap:8px;align-items:${fsJustify};">
      ${c.companyName ? `<div style="font-size:1.1rem;font-weight:700;color:#ffffff;">${c.companyName}</div>` : ""}
      ${c.tagline ? `<p style="color:${c.textColor};margin:0;font-size:0.85rem;">${c.tagline}</p>` : ""}
      <div style="display:flex;gap:14px;margin-top:4px;flex-wrap:wrap;justify-content:${fsJustify};">${socialIcons}</div>
    </div>
    <div style="display:flex;gap:20px;flex-wrap:wrap;align-items:center;justify-content:${fsJustify};">
      ${c.termsLabel ? `<a href="${c.termsHref||"#"}" style="color:${fsAccent};text-decoration:none;font-size:0.875rem;opacity:0.85;">${c.termsLabel}</a>` : ""}
      ${c.privacyLabel ? `<a href="${c.privacyHref||"#"}" style="color:${fsAccent};text-decoration:none;font-size:0.875rem;opacity:0.85;">${c.privacyLabel}</a>` : ""}
      ${c.contactLabel ? `<a href="${c.contactHref||"#"}" style="color:${fsAccent};text-decoration:none;font-size:0.875rem;opacity:0.85;">${c.contactLabel}</a>` : ""}
    </div>
  </div>
</footer>`;}


    case "analytics-banner":
      return c.showBanner
        ? `<div style="background:${c.bgColor};padding:12px 32px;text-align:center;font-size:0.875rem;color:${c.textColor};">${c.bannerText} — ${c.provider}: ${c.trackingId}</div>`
        : "";

    case "affiliate-links":
      return `
<section style="background:${c.bgColor};padding:80px 32px;">
  <div style="max-width:800px;margin:0 auto">
    <h2 style="font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 32px">${c.headline}</h2>
    <div style="display:flex;flex-direction:column;gap:16px">
      ${((c.links as {name:string;description:string;href:string;badge:string}[]) || []).map((l) => `
      <a href="${l.href}" style="display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border:1px solid #e5e7eb;border-radius:12px;text-decoration:none;">
        <div>
          <div style="font-weight:700;color:${c.textColor};margin-bottom:4px">${l.name}</div>
          <div style="color:${c.textColor};opacity:0.6;font-size:0.875rem">${l.description}</div>
        </div>
        ${l.badge ? `<span style="background:#00D4AA;color:#111318;padding:4px 10px;border-radius:20px;font-size:0.75rem;font-weight:700">${l.badge}</span>` : ""}
      </a>`).join("")}
    </div>
  </div>
</section>`;

    case "donation":
      return `
<section style="background:${c.bgColor};padding:80px 32px;text-align:center;">
  <h2 style="font-size:2rem;font-weight:800;color:${c.textColor};margin:0 0 12px">${c.headline}</h2>
  <p style="color:${c.textColor};opacity:0.7;margin:0 0 40px">${c.subheadline}</p>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:32px">
    ${((c.amounts as string[]) || []).map((a) => `<button style="padding:12px 24px;border:2px solid ${c.accentColor};border-radius:8px;background:transparent;color:${c.textColor};font-weight:700;cursor:pointer;">${a}</button>`).join("")}
  </div>
  <a href="${c.ctaHref}" style="background:${c.accentColor};color:#111318;padding:14px 40px;border-radius:8px;text-decoration:none;font-weight:700;font-size:1.125rem;">${c.ctaText}</a>
</section>`;

    // ── NEW 35 BLOCKS EXPORT ────────────────────────────────────────────────

    case "ad-300x250": {
      const sideMode = (c.sideMode as string) || "text";
      const layout = (c.layout as string) || "text-left";
      const isStacked = layout === "stacked";
      const bannerFirst = layout === "banner-left";
      const sideHtml = sideMode === "html"
        ? `<div style="flex:1;min-width:260px">${c.sideContent || ""}</div>`
        : `<div style="flex:1;min-width:260px;display:flex;flex-direction:column;justify-content:center">
          ${c.sideHeading ? `<h2 style="font-size:1.75rem;font-weight:800;color:${c.textColor || "#111318"};margin:0 0 12px;line-height:1.2">${c.sideHeading}</h2>` : ""}
          ${c.sideText ? `<p style="color:${c.textColor || "#111318"};font-size:1rem;line-height:1.6;margin:0">${c.sideText}</p>` : ""}
        </div>`;
      const bannerHtml = `<a href="${c.destinationLink}" style="flex-shrink:0;display:block;align-self:center"><img src="${c.bannerImageUrl}" alt="Ad 300x250" style="width:300px;height:250px;object-fit:cover;display:block;border:1px solid #e2e8f0;border-radius:8px;"></a>`;
      return `
<section style="background:${c.bgColor};padding:48px 32px;">
  <div style="max-width:1100px;margin:0 auto;display:flex;flex-direction:${isStacked ? "column" : "row"};align-items:${isStacked ? "center" : "stretch"};gap:48px;flex-wrap:wrap">
    ${bannerFirst ? `${bannerHtml}${sideHtml}` : `${sideHtml}${bannerHtml}`}
  </div>
</section>`;
    }

    case "ad-728x90":
      return `
<section style="background:${c.bgColor};padding:24px 32px;text-align:center;">
  <a href="${c.destinationLink}" style="display:inline-block">
    <img src="${c.bannerImageUrl}" alt="Ad 728x90" style="width:728px;height:90px;max-width:100%;object-fit:cover;display:block;border:1px solid #e2e8f0;">
  </a>
</section>`;

    case "app-store-links": {
      const align = (c.alignment as string) || "center";
      return `
<section style="background:${c.bgColor};padding:64px 32px;text-align:${align};">
  <div style="max-width:600px;margin:${align === "center" ? "0 auto" : "0"}">
    ${c.sectionTitle ? `<h2 style="font-size:2rem;font-weight:800;color:#0f172a;margin:0 0 8px">${c.sectionTitle}</h2>` : ""}
    ${c.subtitle ? `<p style="color:#64748b;margin:0 0 32px;font-size:1.125rem">${c.subtitle}</p>` : ""}
    <div style="display:flex;gap:16px;justify-content:${align === "center" ? "center" : "flex-start"};flex-wrap:wrap">
      ${c.appStoreUrl ? `<a href="${c.appStoreUrl}" style="display:inline-block;background:#000;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">🍎 App Store</a>` : ""}
      ${c.googlePlayUrl ? `<a href="${c.googlePlayUrl}" style="display:inline-block;background:#1a73e8;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">▶ Google Play</a>` : ""}
    </div>
  </div>
</section>`;
    }

    case "big-numbered-list": {
      const items = (c.items as { text: string }[]) || [];
      return `
<section style="padding:64px 32px;background:#ffffff;">
  <div style="max-width:700px;margin:0 auto;display:flex;flex-direction:column;gap:24px">
    ${items.map((item, i) => `
    <div style="display:flex;align-items:center;gap:24px">
      <div style="width:64px;height:64px;border-radius:50%;background:${c.numberCircleBg};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:1.5rem;font-weight:800;color:${c.numberTextColor}">${i + 1}</div>
      <span style="font-size:${c.fontSize};color:${c.textColor};font-weight:${c.bold ? 700 : 400};line-height:1.5">${item.text}</span>
    </div>`).join("")}
  </div>
</section>`;
    }

    case "block-quote":
      return `
<section id="block-${block.id}" style="background:${c.bgColor};padding:64px 32px;">
  <div style="max-width:760px;margin:0 auto;text-align:center">
    ${c.showQuoteIcon ? `<div style="font-size:4rem;line-height:1;color:${c.textColor};opacity:0.15;margin-bottom:-16px;font-family:Georgia,serif">"</div>` : ""}
    <blockquote style="font-size:${c.fontSize};font-weight:700;color:${c.textColor};line-height:1.35;margin:0 0 24px;font-style:${c.italic !== false ? 'italic' : 'normal'};font-family:${(c.fontFamily as string) || 'Georgia,serif'}">${c.quoteText}</blockquote>
    ${c.authorName ? `<cite style="color:${c.textColor};opacity:0.6;font-style:normal;font-size:0.95rem;font-weight:600">— ${c.authorName}</cite>` : ""}
    ${c.linkUrl ? `<div style="margin-top:20px"><a href="${c.linkUrl}" style="color:${c.textColor};opacity:0.7;font-size:0.9rem;font-weight:600;text-decoration:underline">Continue ↓</a></div>` : ""}
  </div>
</section>`;

    case "card-icons": {
      const cols = Number(c.columns) || 3;
      const cards = (c.cards as { icon: string; title: string; description: string }[]) || [];
      const iconColor = (c.iconColor as string) || "#3b82f6";
      // Convert PascalCase or any format to kebab-case for Iconify lucide set
      // e.g. "ArrowRight" → "arrow-right", "arrow right" → "arrow-right"
      const toKebabCase = (name: string) =>
        name
          .replace(/([A-Z])/g, (m) => "-" + m.toLowerCase())
          .replace(/^-/, "")
          .replace(/[\s_]+/g, "-")
          .toLowerCase();
      // Renders any Lucide icon via Iconify CDN (requires iconify.min.js in <head>)
      const renderIcon = (name: string) => {
        const iconId = "lucide:" + toKebabCase(name || "star");
        return `<span class="iconify" data-icon="${iconId}" style="width:40px;height:40px;color:${iconColor};font-size:40px;display:block;"></span>`;
      };
      const bgColor = (c.bgColor as string) || "#ffffff";
      const textColor = (c.textColor as string) || "#0f172a";
      const sectionTitle = (c.sectionTitle as string) || "";
      return `
<section style="padding:64px 32px;background:${bgColor};">
  <div style="max-width:1100px;margin:0 auto">
    ${sectionTitle ? `<h2 style="text-align:center;font-size:2rem;font-weight:800;color:${textColor};margin:0 0 48px">${sectionTitle}</h2>` : ""}
    <div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:32px">
      ${cards.map(card => `
      <div style="padding:32px;border:1px solid #e5e7eb;border-radius:12px;text-align:center">
        <div style="display:flex;justify-content:center;margin-bottom:16px">${renderIcon(card.icon)}</div>
        <h3 style="font-size:1.125rem;font-weight:700;color:${textColor};margin:0 0 8px">${card.title}</h3>
        <p style="color:#64748b;margin:0;font-size:0.9rem">${card.description}</p>
      </div>`).join("")}
    </div>
  </div>
</section>`;
    }

    case "custom-html":
      return (c.code as string) || (c.htmlContent as string) || "";

    case "form-embed":
      return `
<section style="background:${(c.bgColor as string) || "#ffffff"};padding:40px 32px;">
  <div style="max-width:700px;margin:0 auto">
    ${c.headline ? `<h2 style="font-size:1.75rem;font-weight:700;color:#111318;margin-bottom:24px;text-align:center">${c.headline as string}</h2>` : ""}
    ${(c.embedCode as string) || "<!-- Paste your form embed code here -->"}
  </div>
</section>`;

    case "custom-header-code":
      return `<!-- Custom Header Code: ${((c.code as string) || "").slice(0, 60)} -->`;

    case "embed-video": {
      // Config uses youtubeUrl or iframeCode — convert youtube watch URL to embed URL
      const rawYt = (c.youtubeUrl as string) || "";
      let embedSrc = rawYt;
      const ytMatch = rawYt.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
      if (ytMatch) embedSrc = `https://www.youtube.com/embed/${ytMatch[1]}`;
      const iframeCode = (c.iframeCode as string) || "";
      const videoContent = iframeCode
        ? iframeCode
        : embedSrc
          ? `<iframe src="${embedSrc}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allowfullscreen></iframe>`
          : "<!-- No video URL configured -->";
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:64px 32px;">
  <div style="max-width:800px;margin:0 auto">
    <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px">
      ${videoContent}
    </div>
  </div>
</section>`;
    }

    case "faq-accordion": {
      const faqs = (c.faqs as { question: string; answer: string }[]) || [];
      const faqTitle = (c.sectionTitle as string) || (c.headline as string) || "";
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:64px 32px;">
  <div style="max-width:760px;margin:0 auto">
    ${faqTitle ? `<h2 style="font-size:2rem;font-weight:800;color:${c.textColor||"#0f172a"};margin:0 0 40px;text-align:center">${faqTitle}</h2>` : ""}
    ${faqs.map((faq, i) => `
    <details style="border-bottom:1px solid #e5e7eb;padding:16px 0" ${i === 0 ? "open" : ""}>
      <summary style="font-weight:700;color:${c.textColor};cursor:pointer;list-style:none;display:flex;justify-content:space-between">${faq.question} <span>+</span></summary>
      <p style="color:${c.textColor};opacity:0.7;margin:12px 0 0;line-height:1.6">${faq.answer}</p>
    </details>`).join("")}
  </div>
</section>`;
    }

    case "featured-text-grid":
      return `
<section style="background:${c.bgColor||"#f8fafc"};padding:64px 32px;">
  <div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center">
    <div>
      <h2 style="font-size:3rem;font-weight:800;color:${c.textColor||"#0f172a"};line-height:1.15;margin:0">${c.leftHeroText||""}</h2>
    </div>
    <div>
      <p style="font-size:1.125rem;color:${c.textColor||"#0f172a"};opacity:0.7;line-height:1.7;margin:0">${c.rightDescription||""}</p>
    </div>
  </div>
</section>`;

    case "footer-plain":
      return `
<footer style="background:${c.bgColor};padding:24px 32px;text-align:${c.alignment||"center"};border-top:1px solid rgba(0,0,0,0.1)">
  ${c.showHeart && c.heartText ? `<p style="color:${c.textColor};margin:0 0 4px;font-size:0.8rem">❤ ${c.heartText}</p>` : ""}
  <p style="color:${c.textColor};margin:0;font-size:0.875rem">${c.copyrightText || c.text || ""}</p>
</footer>`;

    case "footer-terms":
      return `
<footer style="background:${c.bgColor};padding:20px 32px;border-top:1px solid rgba(255,255,255,0.08);">
  <div style="max-width:1100px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
    <span style="color:${c.textColor};font-size:0.875rem;">❤ ${c.madeWithText || "Made with love"}</span>
    <div style="display:flex;gap:24px;">
      <a href="${c.termsHref||"#"}" style="color:${c.accentColor||"#00D4AA"};font-size:0.875rem;text-decoration:none;opacity:0.85;">${c.termsLabel||"Terms"}</a>
      <a href="${c.privacyHref||"#"}" style="color:${c.accentColor||"#00D4AA"};font-size:0.875rem;text-decoration:none;opacity:0.85;">${c.privacyLabel||"Privacy"}</a>
      <a href="${c.contactHref||"#"}" style="color:${c.accentColor||"#00D4AA"};font-size:0.875rem;text-decoration:none;opacity:0.85;">${c.contactLabel||"Contact Us"}</a>
    </div>
  </div>
</footer>`;

    case "footer-with-columns": {
      const fwCols = (c.columns as { heading: string; links: { label: string; href: string }[] }[]) || [];
      return `
<footer style="background:${c.bgColor};padding:64px 32px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    <div style="display:grid;grid-template-columns:repeat(${fwCols.length || 3},1fr);gap:48px;margin-bottom:48px">
      ${fwCols.map(col => `
      <div>
        <h4 style="font-weight:700;color:white;margin:0 0 16px;font-size:0.875rem;text-transform:uppercase;letter-spacing:0.1em">${col.heading}</h4>
        <ul style="list-style:none;padding:0;margin:0">
          ${col.links.map(l => `<li style="margin-bottom:8px"><a href="${l.href}" style="color:${c.textColor};text-decoration:none;opacity:0.7">${l.label}</a></li>`).join("")}
        </ul>
      </div>`).join("")}
    </div>
    <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:24px;color:${c.textColor};font-size:0.875rem;text-align:center">
      © ${new Date().getFullYear()} ${c.logo || ""}. All rights reserved.
    </div>
  </div>
</footer>`;
    }

    case "full-width-callout":
      return `
<section id="block-${block.id}" style="background:${c.bgColor};padding:64px 32px;">
  <div style="max-width:1100px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:32px;flex-wrap:wrap">
    <div style="flex:1;min-width:200px">
      <p style="font-size:1.75rem;font-weight:800;color:${c.textColor};margin:0;line-height:1.3">${c.calloutText || ""}</p>
    </div>
    ${c.buttonText ? `<a href="${c.buttonLink||"#"}" style="flex-shrink:0;background:${c.buttonBg||"#22c55e"};color:${c.buttonTextColor||"#ffffff"};padding:14px 36px;border-radius:8px;text-decoration:none;font-weight:700;font-size:1.1rem;white-space:nowrap">${c.buttonText}</a>` : ""}
  </div>
</section>`;

    case "google-adsense":
      return `
<!-- Google AdSense -->
${c.code || c.adCode || "<!-- AdSense code not configured -->"}`;
    case "google-analytics": {
      const gaCode = (c.code as string) || (c.trackingId as string) || "";
      // If it looks like a tracking ID (GA-xxx or G-xxx), wrap it; otherwise inject raw code
      if (gaCode.match(/^(GA-|G-|UA-)/i)) {
        return `<!-- Google Analytics -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=${gaCode}"><\/script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaCode}');<\/script>`;
      }
      return gaCode ? `<!-- Google Analytics -->\n${gaCode}` : `<!-- Google Analytics: No tracking code set -->`;
    }

    case "hero-image": {
      const overlayOpacity = typeof c.overlayDarken === "number" ? c.overlayDarken : 0.5;
      const heroTitle = (c.heroTitle as string) || "";
      const subtitle = (c.subtitle as string) || "";
      const heroImg = (c.heroImageUrl as string) || (c.imageUrl as string) || "";
      // Both 1920x1080 and 1280x720 are 16:9 — use aspect-ratio to show entire image
      return `
<section style="position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#000">
  <img src="${heroImg}" alt="Hero" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center;display:block">
  <div style="position:absolute;inset:0;background:rgba(0,0,0,${overlayOpacity})"></div>
  <div style="position:relative;z-index:1;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 32px">
    ${heroTitle ? `<h1 style="color:#fff;font-size:3rem;font-weight:800;margin:0 0 16px;line-height:1.15">${heroTitle}</h1>` : ""}
    ${subtitle ? `<p style="color:rgba(255,255,255,0.85);font-size:1.25rem;margin:0">${subtitle}</p>` : ""}
  </div>
</section>`; }

    case "hero-text":
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:100px 32px;text-align:${(c.textAlignment as string)||"center"};">
  <div style="max-width:800px;margin:0 auto">
    ${c.headlineText ? `<h1 style="font-size:3.5rem;font-weight:800;color:${c.textColor||"#0f172a"};line-height:1.1;margin:0 0 20px">${c.headlineText}</h1>` : ""}
    ${c.subHeadline ? `<p style="font-size:1.2rem;color:${c.textColor||"#0f172a"};opacity:0.7;margin:0">${c.subHeadline}</p>` : ""}
  </div>
</section>`;

    case "image-block": {
      const layout = (c.layout as string) || "full";
      const urls = [c.imageUrl as string, c.imageUrl2 as string, c.imageUrl3 as string].filter(Boolean);
      const alts = [c.alt1 as string || "", c.alt2 as string || "", c.alt3 as string || ""];
      if (layout === "2-col" || layout === "2col") {
        const twoImgs = urls.slice(0, 2);
        return `
<section style="background:${c.bgColor||"#ffffff"};padding:48px 32px;">
  <div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:16px">
    ${twoImgs.map((u, i) => `<img src="${u}" alt="${alts[i]}" style="width:100%;border-radius:8px;display:block">`).join("")}
  </div>
</section>`;
      }
      if (layout === "3-col" || layout === "3col") {
        const threeImgs = urls.slice(0, 3);
        return `
<section style="background:${c.bgColor||"#ffffff"};padding:48px 32px;">
  <div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">
    ${threeImgs.map((u, i) => `<img src="${u}" alt="${alts[i]}" style="width:100%;border-radius:8px;display:block">`).join("")}
  </div>
</section>`;
      }
      // full width (default)
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:48px 32px;text-align:${(c.alignment as string)||"center"}">
  <div style="max-width:1100px;margin:0 auto">
    <img src="${c.imageUrl||""}" alt="${c.alt1||""}" style="width:100%;border-radius:8px;display:block">
  </div>
</section>`;
    }

    case "image-text": {
      const imgRight = (c.imageSide as string) === "right" || (c.imagePosition as string) === "right";
      const bodyContent = (c.body as string) || (c.bodyText as string) || "";
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto;display:flex;gap:64px;align-items:center;flex-wrap:wrap">
    ${imgRight ? "" : `<div style="flex:1"><img src="${c.imageUrl}" alt="${c.imageAlt||""}" style="width:100%;border-radius:12px;object-fit:cover"></div>`}
    <div style="flex:1">
      ${c.headline ? `<h2 style="font-size:2rem;font-weight:800;color:${c.textColor||"#111318"};margin:0 0 16px">${c.headline}</h2>` : ""}
      ${bodyContent ? `<p style="color:${c.textColor||"#111318"};opacity:0.8;line-height:1.7;margin:0 0 24px">${bodyContent}</p>` : ""}
      ${c.ctaText ? `<a href="${c.ctaHref||"#"}" style="background:${c.accentColor||"#00D4AA"};color:#111318;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700">${c.ctaText}</a>` : ""}
    </div>
    ${imgRight ? `<div style="flex:1"><img src="${c.imageUrl}" alt="${c.imageAlt||""}" style="width:100%;border-radius:12px;object-fit:cover"></div>` : ""}
  </div>
</section>`;
    }

    case "my-feed":
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:64px 32px;">
  <div style="max-width:800px;margin:0 auto">
    <h2 style="font-size:2rem;font-weight:800;color:${c.textColor||"#111318"};margin:0 0 32px">${c.feedTitle||"Latest Posts"}</h2>
    ${((c.channels as { type: string; name: string; embedCode: string }[]) || []).map(ch => `
    <div style="margin-bottom:32px">
      ${ch.name ? `<h3 style="font-size:1rem;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 16px">${ch.name}</h3>` : ""}
      ${ch.embedCode ? ch.embedCode : `<p style="color:#94a3b8;font-style:italic">${ch.type||"Feed"}: Not yet configured</p>`}
    </div>`).join("")}
  </div>
</section>`;

    case "my-stream":
      return `
<section style="background:${c.sectionBgColor};padding:48px 32px;">
  <div style="max-width:80%;margin:0 auto;background:#1e293b;border-radius:16px;padding:32px 40px;display:flex;align-items:center;gap:32px;box-shadow:0 8px 32px rgba(0,0,0,0.2)">
    <div style="width:56px;height:56px;border-radius:50%;background:${c.playerAccentColor};display:flex;align-items:center;justify-content:center;flex-shrink:0">
      <div style="width:0;height:0;border-top:10px solid transparent;border-bottom:10px solid transparent;border-left:18px solid white;margin-left:4px"></div>
    </div>
    <div style="flex:1">
      <div style="color:#ffffff;font-weight:700;font-size:1.1rem;margin-bottom:4px">${c.stationName}</div>
      <div style="color:#94a3b8;font-size:0.8rem">● LIVE</div>
      <div style="margin-top:12px;height:4px;background:#334155;border-radius:2px">
        <div style="width:60%;height:100%;background:${c.playerAccentColor};border-radius:2px"></div>
      </div>
    </div>
  </div>
  ${c.streamUrl ? `<audio src="${c.streamUrl}" controls style="display:none" id="stream-audio"></audio>
<script>document.querySelector('[style*="border-left:18px"]')?.closest('div')?.addEventListener('click',function(){var a=document.getElementById('stream-audio');a.paused?a.play():a.pause()});<\/script>` : ""}
</section>`;

    case "radiojar-player":
    case "aiir-player":
    case "live365-player":
    case "radiokingo-player":
    case "zenofm-player":
    case "other-radio-player": {
      const embedCode = (c.iframeCode as string) || "";
      const embedBg = (c.sectionBgColor as string) || "#ffffff";
      if (!embedCode) return `<section style="background:${embedBg};padding:40px 24px;text-align:center;color:#94a3b8;"><!-- Radio player embed (no iframe code provided) --></section>`;
      return `<section style="background:${embedBg};padding:40px 24px;display:flex;justify-content:center;align-items:center;">${embedCode}</section>`;
    }

    case "other-analytics":
      return (c.code as string) || "";

    case "picture-gallery": {
      const pgCols = Number(c.columns) || 3;
      const photos = (c.photos as { url: string; caption: string }[]) || [];
      return `
<section style="background:${c.bgColor};padding:64px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.galleryHeading ? `<h2 style="font-size:2rem;font-weight:800;color:#0f172a;margin:0 0 40px;text-align:center">${c.galleryHeading}</h2>` : ""}
    <div style="display:grid;grid-template-columns:repeat(${pgCols},1fr);gap:16px">
      ${photos.map(photo => `
      <div style="border-radius:8px;overflow:hidden;position:relative">
        <img src="${photo.url}" alt="${photo.caption||""}" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block">
        ${photo.caption ? `<div style="background:rgba(0,0,0,0.55);color:#fff;padding:6px 10px;position:absolute;bottom:0;left:0;right:0;font-size:0.8rem">${photo.caption}</div>` : ""}
      </div>`).join("")}
    </div>
  </div>
</section>`;
    }

    case "pricing-table": {
      const plans = (c.plans as { name: string; price: string; features: string[]; isPopular: boolean }[]) || [];
      return `
<section style="background:${c.bgColor||"#f8fafc"};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.sectionTitle||c.headline ? `<h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor||"#0f172a"};margin:0 0 12px">${c.sectionTitle||c.headline}</h2>` : ""}
    ${c.subtitle ? `<p style="text-align:center;color:#64748b;margin:0 0 48px">${c.subtitle}</p>` : ""}
    <div style="display:grid;grid-template-columns:repeat(${plans.length||3},1fr);gap:24px">
      ${plans.map(plan => `
      <div style="padding:40px 32px;border:${plan.isPopular ? "2px solid #00D4AA" : "1px solid #e5e7eb"};border-radius:16px;background:#fff;position:relative">
        ${plan.isPopular ? `<div style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);background:#00D4AA;color:#111318;padding:4px 16px;border-radius:20px;font-size:0.75rem;font-weight:700;white-space:nowrap">Most Popular</div>` : ""}
        <h3 style="font-size:1.25rem;font-weight:700;color:#0f172a;margin:0 0 8px">${plan.name}</h3>
        <div style="font-size:2.5rem;font-weight:800;color:#0f172a;margin:0 0 24px">$${plan.price}<span style="font-size:1rem;opacity:0.5">/mo</span></div>
        <ul style="list-style:none;padding:0;margin:0 0 32px">
          ${(plan.features||[]).map(f => `<li style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#374151;font-size:0.9rem">✓ ${f}</li>`).join("")}
        </ul>
        <a href="#" style="display:block;text-align:center;padding:12px;border-radius:8px;background:${plan.isPopular ? "#00D4AA" : "#f1f5f9"};color:${plan.isPopular ? "#111318" : "#374151"};text-decoration:none;font-weight:700">Get Started</a>
      </div>`).join("")}
    </div>
  </div>
</section>`;
    }

    case "regular-text": {
      const regBody = (c.bodyContent as string) || (c.bodyText as string) || "";
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:64px 32px;">
  <div style="max-width:760px;margin:0 auto;text-align:${(c.alignment as string)||"left"}">
    ${c.headline ? `<h2 style="font-size:2rem;font-weight:800;color:${c.textColor||"#0f172a"};margin:0 0 24px">${c.headline}</h2>` : ""}
    <div style="color:${c.textColor||"#475569"};font-size:1rem;line-height:1.8">${regBody.replace(/\n/g,"<br>")}</div>
  </div>
</section>`;
    }

    case "share-this-page":
      return `
<section style="background:${c.widgetBg||c.bgColor||"#f8fafc"};padding:48px 32px;text-align:${(c.alignment as string)||"center"};">
  <p style="color:#374151;margin:0 0 16px;font-weight:600">${c.widgetTitle||c.label||"Share this page"}</p>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
    <a href="https://twitter.com/intent/tweet?url=PAGE_URL" target="_blank" style="width:40px;height:40px;border-radius:50%;background:#000;color:#fff;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:0.875rem">X</a>
    <a href="https://www.facebook.com/sharer/sharer.php?u=PAGE_URL" target="_blank" style="width:40px;height:40px;border-radius:50%;background:#1877f2;color:#fff;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:0.875rem">f</a>
    <a href="https://wa.me/?text=PAGE_URL" target="_blank" style="width:40px;height:40px;border-radius:50%;background:#25d366;color:#fff;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:0.875rem">W</a>
    <a href="https://www.linkedin.com/shareArticle?url=PAGE_URL" target="_blank" style="width:40px;height:40px;border-radius:50%;background:#0077b5;color:#fff;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:0.875rem">in</a>
    <a href="mailto:?body=PAGE_URL" style="width:40px;height:40px;border-radius:50%;background:#6b7280;color:#fff;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:0.875rem">✉</a>
  </div>
</section>`;

    case "site-nav-menu": {
      const navLinks = (c.links as { label: string; href: string }[]) || [];
      const navFont = (c.navFontFamily as string) || "system-ui, -apple-system, sans-serif";
      const logoDisplay = (c.logoType as string) === "image" && c.logoImageUrl
        ? `<img src="${c.logoImageUrl}" alt="${c.logoText||"Logo"}" style="height:40px;object-fit:contain">`
        : `<span style="font-weight:800;font-size:1.25rem;color:${c.textColor||"#0f172a"};font-family:${navFont}">${c.logoText||c.logo||""}</span>`;
      return `
<nav style="background:${c.bgColor||"#ffffff"};padding:16px 32px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;font-family:${navFont}">
  <a href="${c.logoLinkUrl||"index.html"}" style="text-decoration:none">${logoDisplay}</a>
  <ul style="list-style:none;display:flex;gap:24px;margin:0;padding:0;flex-wrap:wrap">
    ${navLinks.map(l => `<li><a href="${l.href}" style="color:${c.textColor||"#0f172a"};text-decoration:none;opacity:0.8;font-family:${navFont}">${l.label}</a></li>`).join("")}
  </ul>
</nav>`;
    }

    case "social-links": {
      // Config stores individual URL fields: twitterUrl, facebookUrl, instagramUrl, linkedinUrl, tiktokUrl
      const socialItems: { platform: string; url: string; bg: string }[] = [];
      if (c.twitterUrl && c.twitterUrl !== "#") socialItems.push({ platform: "Twitter / X", url: c.twitterUrl as string, bg: "#000" });
      if (c.facebookUrl && c.facebookUrl !== "#") socialItems.push({ platform: "Facebook", url: c.facebookUrl as string, bg: "#1877f2" });
      if (c.instagramUrl && c.instagramUrl !== "#") socialItems.push({ platform: "Instagram", url: c.instagramUrl as string, bg: "#e1306c" });
      if (c.linkedinUrl && c.linkedinUrl !== "#") socialItems.push({ platform: "LinkedIn", url: c.linkedinUrl as string, bg: "#0077b5" });
      if (c.tiktokUrl && c.tiktokUrl !== "#") socialItems.push({ platform: "TikTok", url: c.tiktokUrl as string, bg: "#010101" });
      // Also support legacy array format
      const legacySocials = (c.socials as { platform: string; url: string }[]) || [];
      const allSocials = socialItems.length ? socialItems : legacySocials.map(s => ({ ...s, bg: "#374151" }));
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:48px 32px;text-align:${(c.alignment as string)||"center"};">
  <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
    ${allSocials.map(s => `<a href="${s.url}" target="_blank" style="background:${s.bg};color:#fff;text-decoration:none;font-weight:600;padding:10px 20px;border-radius:8px;font-size:0.9rem">${s.platform}</a>`).join("")}
  </div>
</section>`;
    }

    case "team-members": {
      const members = (c.members as { name: string; role?: string; bio: string; imageUrl: string }[]) || [];
      return `
<section style="background:${c.sectionBg||c.bgColor||"#ffffff"};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.sectionTitle||c.headline ? `<h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor||"#0f172a"};margin:0 0 48px">${c.sectionTitle||c.headline}</h2>` : ""}
    <div style="display:grid;grid-template-columns:repeat(${Number(c.columns)||3},1fr);gap:40px">
      ${members.map(m => `
      <div style="text-align:center">
        <img src="${m.imageUrl}" alt="${m.name}" style="width:120px;height:120px;border-radius:50%;object-fit:cover;margin:0 auto 16px;display:block">
        <div style="font-weight:700;color:${c.textColor||"#0f172a"};margin-bottom:4px">${m.name}</div>
        ${m.role ? `<div style="color:${c.textColor||"#0f172a"};opacity:0.6;font-size:0.875rem;margin-bottom:8px">${m.role}</div>` : ""}
        ${m.bio ? `<p style="color:${c.textColor||"#374151"};opacity:0.7;font-size:0.875rem;margin:0">${m.bio}</p>` : ""}
      </div>`).join("")}
    </div>
  </div>
</section>`;
    }

    case "testimonials-block": {
      const testimonials = (c.testimonials as { quote: string; author: string; role?: string; avatarUrl?: string }[]) || [];
      return `
<section style="background:${c.bgColor||"#f9fafb"};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.sectionTitle||c.headline ? `<h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor||"#0f172a"};margin:0 0 48px">${c.sectionTitle||c.headline}</h2>` : ""}
    <div style="display:grid;grid-template-columns:repeat(${Number(c.columns)||Math.min(testimonials.length,3)||1},1fr);gap:32px">
      ${testimonials.map(t => `
      <div style="padding:32px;background:#fff;border-radius:12px;border:1px solid #e5e7eb">
        <p style="color:${c.textColor||"#374151"};font-style:italic;margin:0 0 20px;line-height:1.6">"${t.quote}"</p>
        <div style="display:flex;align-items:center;gap:12px">
          ${t.avatarUrl ? `<img src="${t.avatarUrl}" alt="${t.author}" style="width:40px;height:40px;border-radius:50%;object-fit:cover">` : ""}
          <div>
            <div style="font-weight:700;color:${c.textColor||"#0f172a"};font-size:0.875rem">${t.author}</div>
            ${t.role ? `<div style="color:${c.textColor||"#374151"};opacity:0.6;font-size:0.75rem">${t.role}</div>` : ""}
          </div>
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>`;
    }

    case "text-columns": {
      // Config stores columns as [{ content: "..." }] and columnLayout as "2","3","4"
      const tcols = (c.columns as { content?: string; heading?: string; body?: string }[]) || [];
      const colCount = Number(c.columnLayout) || tcols.length || 2;
      return `
<section style="background:${c.bgColor||"#ffffff"};padding:64px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.headline ? `<h2 style="font-size:2rem;font-weight:800;color:${c.textColor||"#0f172a"};margin:0 0 40px;text-align:center">${c.headline}</h2>` : ""}
    <div style="display:grid;grid-template-columns:repeat(${colCount},1fr);gap:40px">
      ${tcols.map(col => `
      <div>
        ${col.heading ? `<h3 style="font-size:1.125rem;font-weight:700;color:${c.textColor||"#0f172a"};margin:0 0 12px">${col.heading}</h3>` : ""}
        <p style="color:${c.textColor||"#374151"};opacity:0.8;line-height:1.7;margin:0">${col.content || col.body || ""}</p>
      </div>`).join("")}
    </div>
  </div>
</section>`;
    }

    case "video-gallery-rows": {
      // Config stores rows: [{ category: string, videos: [{ embedCode, description }] }]
      const rows = (c.rows as { category: string; videos: { embedCode?: string; description?: string }[] }[]) || [];
      return `
<section style="background:${c.bgColor||c.sectionBg||"#0f172a"};padding:64px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.sectionHeading||c.headline ? `<h2 style="font-size:2rem;font-weight:800;color:${c.textColor||"#ffffff"};margin:0 0 40px">${c.sectionHeading||c.headline}</h2>` : ""}
    ${rows.map(row => `
    <div style="margin-bottom:48px">
      ${row.category ? `<h3 style="font-size:1.125rem;font-weight:700;color:${c.textColor||"#ffffff"};margin:0 0 20px;opacity:0.8">${row.category}</h3>` : ""}
      <div style="display:flex;gap:24px;flex-wrap:wrap">
        ${(row.videos||[]).map(v => `
        <div style="flex:1;min-width:280px">
          <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:8px;background:#1e293b">
            ${v.embedCode ? v.embedCode.replace(/<iframe/g,'<iframe style="position:absolute;top:0;left:0;width:100%;height:100%;border:0"') : "<!-- No embed code -->"}
          </div>
          ${v.description ? `<p style="color:${c.textColor||"#94a3b8"};font-size:0.875rem;margin:8px 0 0">${v.description}</p>` : ""}
        </div>`).join("")}
      </div>
    </div>`).join("")}
  </div>
</section>`;
    }

    case "web-feature-cards": {
      const wfCards = (c.cards as { imageUrl: string; title: string; description: string }[]) || [];
      return `
<section style="background:${c.bgColor||"#f8fafc"};padding:80px 32px;">
  <div style="max-width:1100px;margin:0 auto">
    ${c.sectionTitle||c.headline ? `<h2 style="text-align:center;font-size:2rem;font-weight:800;color:${c.textColor||"#0f172a"};margin:0 0 48px">${c.sectionTitle||c.headline}</h2>` : ""}
    <div style="display:grid;grid-template-columns:repeat(${Number(c.columns)||2},1fr);gap:32px">
      ${wfCards.map(card => `
      <div style="border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;background:#fff">
        ${card.imageUrl ? `<img src="${card.imageUrl}" alt="${card.title}" style="width:100%;height:200px;object-fit:cover">` : ""}
        <div style="padding:24px">
          <h3 style="font-size:1.125rem;font-weight:700;color:${c.textColor||"#0f172a"};margin:0 0 8px">${card.title}</h3>
          <p style="color:${c.textColor||"#374151"};opacity:0.7;margin:0;font-size:0.9rem">${card.description}</p>
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>`;
    }

    case "website-seo":
      return `<!-- SEO: ${c.seoTitle||""} | ${c.seoDescription||""} -->`;

    case "cta-button": {
      const isSolid = (c.visualStyle as string) !== "outline";
      const btnAlign = (c.alignment as string) || "center";
      return `
<section id="block-${block.id}" style="padding:28px 32px;text-align:${btnAlign};">
  <a href="${c.destinationLink||"#"}" style="display:inline-block;padding:14px 40px;border-radius:8px;text-decoration:none;font-weight:700;font-size:1.1rem;background:${isSolid ? c.primaryColor : "transparent"};color:${isSolid ? c.textColor : c.primaryColor};border:${isSolid ? "none" : `2px solid ${c.primaryColor}`};">${c.buttonLabel}</a>
</section>`;
    }

    default:
      return `<section id="block-${block.id}" style="padding:32px;text-align:center;color:#6b7280;"><p>Block type: ${block.type}</p></section>`;
  }
}

// Map of font family CSS values to Google Fonts query names
const GOOGLE_FONT_MAP: Record<string, string> = {
  "'Inter', sans-serif": "Inter:wght@400;500;600;700;800;900",
  "'Roboto', sans-serif": "Roboto:wght@400;500;700;900",
  "'Open Sans', sans-serif": "Open+Sans:wght@400;500;600;700;800",
  "'Lato', sans-serif": "Lato:wght@400;700;900",
  "'Montserrat', sans-serif": "Montserrat:wght@400;500;600;700;800;900",
  "'Poppins', sans-serif": "Poppins:wght@400;500;600;700;800;900",
  "'Raleway', sans-serif": "Raleway:wght@400;500;600;700;800;900",
  "'Nunito Sans', sans-serif": "Nunito+Sans:wght@400;500;600;700;800",
  "'DM Sans', sans-serif": "DM+Sans:wght@400;500;600;700;800",
  "'Outfit', sans-serif": "Outfit:wght@400;500;600;700;800;900",
  "'Plus Jakarta Sans', sans-serif": "Plus+Jakarta+Sans:wght@400;500;600;700;800",
  "'Bricolage Grotesque', sans-serif": "Bricolage+Grotesque:wght@400;500;600;700;800",
  "'Figtree', sans-serif": "Figtree:wght@400;500;600;700;800;900",
  "'Geist', sans-serif": "Geist:wght@400;500;600;700;800;900",
};

function getGoogleFontLinks(blocks: BlockInstance[]): string {
  const fontQueries = new Set<string>();
  for (const block of blocks) {
    const c = block.config as Record<string, unknown>;
    if (block.type === "site-nav-menu" && c.navFontFamily) {
      const query = GOOGLE_FONT_MAP[c.navFontFamily as string];
      if (query) fontQueries.add(query);
    }
    if (c.fontFamily) {
      const query = GOOGLE_FONT_MAP[c.fontFamily as string];
      if (query) fontQueries.add(query);
    }
  }
  if (fontQueries.size === 0) return "";
  const families = Array.from(fontQueries).join("&family=");
  return `  <link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <link href="https://fonts.googleapis.com/css2?family=${families}&display=swap" rel="stylesheet">`;
}

function renderPage(page: Page, allPages: Page[], projectName: string): string {
  const blocksHtml = page.blocks.map((b) => {
    const html = renderBlock(b);
    // Wrap in a scroll target div if the rendered HTML doesn't already have an id
    if (!html.includes(`id="block-${b.id}"`)) {
      return `<div id="block-${b.id}">${html}</div>`;
    }
    return html;
  }).join("\n");
  const googleFontLinks = getGoogleFontLinks(page.blocks);

  const navLinks = allPages
    .map((p) => `<a href="${p.slug === "index" ? "index.html" : p.slug + ".html"}" style="color:inherit;text-decoration:none;padding:4px 8px;">${p.name}</a>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.name} — ${projectName}</title>
  <script src="https://code.iconify.design/3/3.1.1/iconify.min.js"></script>
${googleFontLinks ? googleFontLinks + "\n" : ""}  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    img { max-width: 100%; height: auto; display: block; }
    a { word-break: break-word; }
    /* Responsive grid overrides */
    @media (max-width: 768px) {
      section { padding-left: 16px !important; padding-right: 16px !important; }
      section > div[style*="display:flex"], section > div[style*="display: flex"] { flex-direction: column !important; gap: 32px !important; }
      section > div[style*="grid-template-columns: repeat(3"] { grid-template-columns: 1fr !important; }
      section > div[style*="grid-template-columns: repeat(2"] { grid-template-columns: 1fr !important; }
      section > div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
      section > div[style*="grid-template-columns: 1fr 1fr 1fr"] { grid-template-columns: 1fr !important; }
      h1 { font-size: 2rem !important; }
      h2 { font-size: 1.5rem !important; }
      nav { flex-wrap: wrap; gap: 8px !important; }
      nav ul { flex-wrap: wrap !important; gap: 12px !important; }
    }
    @media (max-width: 480px) {
      h1 { font-size: 1.75rem !important; }
      section { padding-top: 48px !important; padding-bottom: 48px !important; }
    }
  </style>
</head>
<body>
${blocksHtml}
${allPages.length > 1 ? `<!-- Page navigation: ${navLinks} -->` : ""}
</body>
</html>`;
}

// Pure browser ZIP implementation (no external dependencies)
// Uses the ZIP format spec to create a valid .zip file in memory

function strToBytes(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

function crc32(data: Uint8Array): number {
  const table = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[i] = c;
    }
    return t;
  })();
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) crc = table[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function writeUint16LE(view: DataView, offset: number, val: number) {
  view.setUint16(offset, val, true);
}
function writeUint32LE(view: DataView, offset: number, val: number) {
  view.setUint32(offset, val, true);
}

function buildZip(files: { name: string; data: Uint8Array }[]): Blob {
  const localHeaders: Uint8Array[] = [];
  const centralDirs: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = strToBytes(file.name);
    const crc = crc32(file.data);
    const size = file.data.length;

    // Local file header (30 bytes + name)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    writeUint32LE(lv, 0, 0x04034b50); // signature
    writeUint16LE(lv, 4, 20);          // version needed
    writeUint16LE(lv, 6, 0);           // flags
    writeUint16LE(lv, 8, 0);           // compression (stored)
    writeUint16LE(lv, 10, 0);          // mod time
    writeUint16LE(lv, 12, 0);          // mod date
    writeUint32LE(lv, 14, crc);
    writeUint32LE(lv, 18, size);       // compressed size
    writeUint32LE(lv, 22, size);       // uncompressed size
    writeUint16LE(lv, 26, nameBytes.length);
    writeUint16LE(lv, 28, 0);          // extra field length
    localHeader.set(nameBytes, 30);
    localHeaders.push(localHeader);

    // Central directory entry (46 bytes + name)
    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    writeUint32LE(cv, 0, 0x02014b50);  // signature
    writeUint16LE(cv, 4, 20);          // version made by
    writeUint16LE(cv, 6, 20);          // version needed
    writeUint16LE(cv, 8, 0);           // flags
    writeUint16LE(cv, 10, 0);          // compression
    writeUint16LE(cv, 12, 0);          // mod time
    writeUint16LE(cv, 14, 0);          // mod date
    writeUint32LE(cv, 16, crc);
    writeUint32LE(cv, 20, size);
    writeUint32LE(cv, 24, size);
    writeUint16LE(cv, 28, nameBytes.length);
    writeUint16LE(cv, 30, 0);          // extra
    writeUint16LE(cv, 32, 0);          // comment
    writeUint16LE(cv, 34, 0);          // disk start
    writeUint16LE(cv, 36, 0);          // internal attr
    writeUint32LE(cv, 38, 0);          // external attr
    writeUint32LE(cv, 42, offset);     // local header offset
    central.set(nameBytes, 46);
    centralDirs.push(central);

    offset += localHeader.length + file.data.length;
  }

  const centralSize = centralDirs.reduce((s, c) => s + c.length, 0);

  // End of central directory (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  writeUint32LE(ev, 0, 0x06054b50);
  writeUint16LE(ev, 4, 0);
  writeUint16LE(ev, 6, 0);
  writeUint16LE(ev, 8, files.length);
  writeUint16LE(ev, 10, files.length);
  writeUint32LE(ev, 12, centralSize);
  writeUint32LE(ev, 16, offset);
  writeUint16LE(ev, 20, 0);

  const parts: Uint8Array[] = [];
  for (let i = 0; i < files.length; i++) {
    parts.push(localHeaders[i]);
    parts.push(files[i].data);
  }
  for (const c of centralDirs) parts.push(c);
  parts.push(eocd);

  return new Blob(parts, { type: "application/zip" });
}

export async function exportSiteAsZip(project: Project): Promise<void> {
  const files: { name: string; data: Uint8Array }[] = [];

  for (const page of project.pages) {
    const html = renderPage(page, project.pages, project.name);
    const filename = page.slug === "index" ? "index.html" : `${page.slug}.html`;
    files.push({ name: filename, data: strToBytes(html) });
  }

  const blob = buildZip(files);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${project.slug || "my-site"}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
