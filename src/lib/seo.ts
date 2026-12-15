// Structured data (schema.org JSON-LD) for qdn.vn.
// One @graph per page: the organisation, the website, this page, its breadcrumb,
// plus page-specific nodes (services, products, article, FAQ).
// Only facts that are shown on the site go in here — no ratings, prices or dates we can't back up.

export type Lang = 'en' | 'vi';
export type PageKey =
  | 'home' | 'services' | 'shopify' | 'products' | 'work'
  | 'about' | 'journal' | 'article' | 'contact';

export const SITE = 'https://qdn.vn';
const ORG = `${SITE}/#org`;
const WEBSITE = `${SITE}/#website`;
const FOUNDER = `${SITE}/#founder`;

// Set this to the day the article goes live (YYYY-MM-DD) before deploying.
export const ARTICLE_PUBLISHED = '2026-12-15';

const t = (lang: Lang, en: string, vi: string) => (lang === 'vi' ? vi : en);
const abs = (path: string) => new URL(path, SITE).href;
const local = (lang: Lang, path: string) => (lang === 'vi' ? (path === '/' ? '/vi' : `/vi${path}`) : path);

const PATHS: Record<PageKey, string> = {
  home: '/', services: '/services', shopify: '/shopify', products: '/products', work: '/work',
  about: '/about', journal: '/journal', article: '/journal/built-it-with-ai', contact: '/contact',
};

const CRUMB: Record<PageKey, [string, string]> = {
  home: ['Home', 'Trang chủ'], services: ['Services', 'Dịch vụ'], shopify: ['Shopify', 'Shopify'],
  products: ['Products', 'Sản phẩm'], work: ['Work', 'Dự án'], about: ['About', 'Giới thiệu'],
  journal: ['Journal', 'Blog'], article: ['Built it with AI? The last 20% nobody shows you', 'Làm app bằng AI? 20% cuối không ai cho bạn thấy'],
  contact: ['Contact', 'Liên hệ'],
};

const PAGE_TYPE: Record<PageKey, string> = {
  home: 'WebPage', services: 'WebPage', shopify: 'WebPage', products: 'CollectionPage', work: 'CollectionPage',
  about: 'AboutPage', journal: 'CollectionPage', article: 'WebPage', contact: 'ContactPage',
};

function organization(lang: Lang) {
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': ORG,
    name: 'QDN',
    legalName: t(lang, 'QDN Company Limited', 'Công ty TNHH QDN'),
    alternateName: t(lang, 'Công ty TNHH QDN', 'QDN Company Limited'),
    taxID: '0402221880',
    url: `${SITE}/`,
    logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png`, width: 512, height: 512 },
    image: `${SITE}/assets/og.png`,
    email: 'hello@qdn.vn',
    slogan: 'Software that runs your business.',
    description: t(lang,
      'QDN is a software studio in Da Nang, Vietnam. We build custom apps, ERP and operations systems and AI agents for companies going digital, take AI-built prototypes to production, and build for Shopify. We also make our own products: QOne and Shopify apps.',
      'QDN là studio phần mềm tại Đà Nẵng, Việt Nam. Chúng tôi xây app riêng, hệ thống ERP/vận hành và AI agent cho doanh nghiệp chuyển đổi số, đưa prototype làm bằng AI thành sản phẩm thật, và làm Shopify. QDN cũng có sản phẩm riêng: QOne và các app Shopify.'),
    address: lang === 'vi'
      ? { '@type': 'PostalAddress', streetAddress: '8 Lưu Quý Kỳ, P. Hòa Cường', addressLocality: 'TP. Đà Nẵng', addressCountry: 'VN' }
      : { '@type': 'PostalAddress', streetAddress: '8 Luu Quy Ky Street, Hoa Cuong Ward', addressLocality: 'Da Nang City', addressCountry: 'VN' },
    telephone: '+84768018866',
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:30', closes: '17:30' },
    areaServed: 'Worldwide',
    knowsLanguage: ['en', 'vi'],
    founder: { '@id': FOUNDER },
    contactPoint: {
      '@type': 'ContactPoint', contactType: 'sales', email: 'hello@qdn.vn', telephone: '+84768018866',
      availableLanguage: ['English', 'Vietnamese'], url: abs(local(lang, '/contact')),
    },
    knowsAbout: [
      'Digital transformation', 'Custom software development', 'ERP systems', 'AI agents',
      'Business process automation', 'AI prototype to production', 'Shopify development',
      'Shopify app development', 'Web and mobile apps', 'SaaS',
    ],
    owns: [{ '@id': `${SITE}/#qone` }, { '@id': `${SITE}/#qsortby` }, { '@id': `${SITE}/#qpushly` }, { '@id': `${SITE}/#qprive` }],
  };
}

function founder(lang: Lang) {
  return {
    '@type': 'Person',
    '@id': FOUNDER,
    name: 'Quang Dinh',
    alternateName: 'Đinh Ngọc Quang',
    jobTitle: 'CEO & Founder',
    worksFor: { '@id': ORG },
    url: abs(local(lang, '/about')),
    knowsAbout: ['Shopify', 'Software architecture', 'AI agents', 'Digital transformation'],
  };
}

function website() {
  return {
    '@type': 'WebSite', '@id': WEBSITE, url: `${SITE}/`, name: 'QDN',
    inLanguage: ['en', 'vi'], publisher: { '@id': ORG },
  };
}

function breadcrumb(lang: Lang, page: PageKey) {
  const items: [string, string][] = [[t(lang, 'Home', 'Trang chủ'), local(lang, '/')]];
  if (page === 'article') items.push([t(lang, ...CRUMB.journal), local(lang, PATHS.journal)]);
  if (page !== 'home') items.push([t(lang, ...CRUMB[page]), local(lang, PATHS[page])]);
  return {
    '@type': 'BreadcrumbList',
    '@id': `${abs(local(lang, PATHS[page]))}#breadcrumb`,
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
  };
}

// ---- products -------------------------------------------------------------
function products(lang: Lang) {
  const app = (id: string, name: string, url: string, en: string, vi: string, extra: object = {}) => ({
    '@type': 'SoftwareApplication', '@id': `${SITE}/#${id}`, name, url,
    description: t(lang, en, vi), publisher: { '@id': ORG }, ...extra,
  });
  const shopify = { applicationCategory: 'BusinessApplication', operatingSystem: 'Shopify' };
  return [
    app('qone', 'QOne', 'https://qone.work',
      'The command center for service companies and agencies: projects, tasks and sprints, time tracking, invoicing and an AI assistant.',
      'Trung tâm điều hành cho công ty dịch vụ và agency: dự án, công việc và sprint, chấm công, hóa đơn và trợ lý AI.',
      { '@type': 'WebApplication', applicationCategory: 'BusinessApplication', operatingSystem: 'Web' }),
    app('qsortby', 'QSortby', 'https://apps.shopify.com/qsortby',
      'Shopify app that auto-sorts collections — best sellers up front, sold-out pushed down — with smart upsells.',
      'App Shopify tự sắp xếp collection — hàng bán chạy lên đầu, hàng hết đẩy xuống — kèm gợi ý bán thêm thông minh.',
      { ...shopify, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', description: 'Free plan' } }),
    app('qpushly', 'QPushly', 'https://apps.shopify.com/qpushly',
      'Shopify app for web push notifications and abandoned-cart recovery.',
      'App Shopify gửi web push và khôi phục giỏ hàng bị bỏ quên.',
      { ...shopify, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', description: 'Free plan' } }),
    app('qprive', 'QPrive', 'https://qprive.com/',
      'Memberships and member-only perks for Shopify stores (coming soon).',
      'Membership và ưu đãi riêng cho thành viên trên Shopify (sắp ra mắt).', shopify),
  ];
}

// ---- services -------------------------------------------------------------
function service(lang: Lang, page: PageKey, id: string, en: string, vi: string, enD: string, viD: string, type: string) {
  return {
    '@type': 'Service', '@id': `${abs(local(lang, PATHS[page]))}#${id}`,
    name: t(lang, en, vi), description: t(lang, enD, viD), serviceType: type,
    provider: { '@id': ORG }, areaServed: 'Worldwide',
  };
}

function servicesNodes(lang: Lang) {
  const s = (id: string, en: string, vi: string, enD: string, viD: string, type: string) => service(lang, 'services', id, en, vi, enD, viD, type);
  const list = [
    s('erp', 'ERP & operations systems', 'Hệ thống ERP & vận hành',
      'One system for orders, inventory, finance and HR — replacing spreadsheets and disconnected tools.',
      'Một hệ thống cho đơn hàng, kho, tài chính và nhân sự — thay cho bảng tính và các công cụ rời rạc.', 'Custom ERP development'),
    s('dashboards', 'Dashboards & reporting', 'Dashboard & báo cáo',
      'Live dashboards and reports built from the data your business already has.',
      'Dashboard và báo cáo trực tiếp từ dữ liệu doanh nghiệp đang có.', 'Business intelligence'),
    s('apps', 'Web & mobile apps', 'App web & mobile',
      'Custom web and mobile apps for your team and your customers.',
      'App web và mobile riêng cho đội ngũ và khách hàng của bạn.', 'Custom software development'),
    s('ai-audit', 'AI readiness audit', 'Đánh giá sẵn sàng AI',
      'A one-week review of where AI can save time and money in your business.',
      'Một tuần rà soát xem AI có thể tiết kiệm thời gian và tiền ở đâu trong doanh nghiệp.', 'AI consulting'),
    s('ai-agents', 'AI agent build', 'Xây AI agent',
      'AI agents that take over repetitive work, with people approving what matters. Typically 2–6 weeks.',
      'AI agent nhận việc lặp lại, con người duyệt những gì quan trọng. Thường 2–6 tuần.', 'AI agent development'),
    s('ai-training', 'Team AI training', 'Đào tạo AI cho đội ngũ',
      'One- to two-day hands-on AI training for your team.',
      'Đào tạo AI thực hành 1–2 ngày cho đội ngũ.', 'AI training'),
    s('prototype', 'AI prototype to production', 'Từ prototype AI đến sản phẩm thật',
      'We audit and harden apps built with AI coding tools so they are safe for real users, payments and data.',
      'Rà soát và gia cố app làm bằng công cụ AI để an toàn với người dùng, thanh toán và dữ liệu thật.', 'Software audit and hardening'),
    s('consulting', 'Consulting & discovery sprint', 'Tư vấn & discovery sprint',
      'Consulting before code: we map how your business works and leave you with a clickable mockup and a fixed quote.',
      'Tư vấn trước khi code: vẽ lại cách doanh nghiệp vận hành, kèm mockup bấm thử và báo giá cố định.', 'IT consulting'),
  ];
  return [...list, {
    '@type': 'OfferCatalog', '@id': `${abs(local(lang, PATHS.services))}#catalog`,
    name: t(lang, 'QDN services', 'Dịch vụ của QDN'),
    itemListElement: list.map((x) => ({ '@type': 'Offer', itemOffered: { '@id': x['@id'] } })),
  }];
}

function shopifyNodes(lang: Lang) {
  const s = (id: string, en: string, vi: string, enD: string, viD: string) =>
    service(lang, 'shopify', id, en, vi, enD, viD, 'Shopify development');
  return [
    s('themes', 'Shopify theme development', 'Phát triển theme Shopify', 'Custom and customised Shopify themes.', 'Theme Shopify riêng và tùy biến.'),
    s('apps', 'Shopify app development', 'Phát triển app Shopify', 'Custom and public Shopify apps.', 'App Shopify riêng và app công khai.'),
    s('app-store', 'Shopify App Store publishing', 'Đưa app lên Shopify App Store', 'Building and publishing apps on the Shopify App Store.', 'Xây và đưa app lên Shopify App Store.'),
    s('checkout', 'Checkout & Shopify Functions', 'Checkout & Shopify Functions', 'Checkout extensions and Shopify Functions.', 'Checkout extension và Shopify Functions.'),
    s('plus', 'Headless & Shopify Plus', 'Headless & Shopify Plus', 'Headless storefronts and Shopify Plus builds.', 'Storefront headless và dự án Shopify Plus.'),
    s('integrations', 'Shopify integrations & migration', 'Tích hợp & chuyển đổi sang Shopify', 'Integrations with ERP, POS and accounting, and migrations to Shopify.', 'Tích hợp với ERP, POS, kế toán và chuyển dữ liệu sang Shopify.'),
  ];
}

function article(lang: Lang) {
  const url = abs(local(lang, PATHS.article));
  return {
    '@type': 'BlogPosting', '@id': `${url}#article`,
    headline: t(lang, 'Built it with AI? The last 20% nobody shows you', 'Làm app bằng AI? 20% cuối không ai cho bạn thấy'),
    description: t(lang,
      'What usually breaks between an AI-built demo and a product people pay for — and an eight-point check you can run in an afternoon.',
      'Điều gì thường gãy giữa bản demo làm bằng AI và sản phẩm người ta chịu trả tiền — kèm 8 điểm tự kiểm tra trong một buổi chiều.'),
    image: abs('/images/journal-ai-prototype.webp'),
    inLanguage: lang,
    datePublished: ARTICLE_PUBLISHED, dateModified: ARTICLE_PUBLISHED,
    author: { '@id': FOUNDER }, publisher: { '@id': ORG },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    isPartOf: { '@id': `${abs(local(lang, PATHS.journal))}#blog` },
    about: ['AI-built apps', 'Vibe coding', 'Software security', 'Production readiness'],
  };
}

function blog(lang: Lang) {
  const url = abs(local(lang, PATHS.journal));
  return {
    '@type': 'Blog', '@id': `${url}#blog`, name: t(lang, 'QDN Journal', 'Blog QDN'), url,
    inLanguage: lang, publisher: { '@id': ORG },
    blogPost: [{ '@id': `${abs(local(lang, PATHS.article))}#article` }],
  };
}

function faq(lang: Lang) {
  const qa: [string, string, string, string][] = [
    ['How fast can we see something?', 'Usually a clickable AI mockup within a day of kickoff.',
      'Bao lâu thì thấy được sản phẩm đầu tiên?', 'Thường có mockup AI bấm thử được trong vòng 1 ngày sau khi bắt đầu.'],
    ['How much does a project cost?', 'Every project gets a fixed quote after a free 30-min call — you know the price before we start.',
      'Một dự án tốn bao nhiêu?', 'Mỗi dự án có báo giá cố định sau buổi gọi 30 phút miễn phí — bạn biết chi phí trước khi bắt đầu.'],
    ['Do we own the code and IP?', 'Yes. Everything we build for you is yours — no lock-in.',
      'Chúng tôi có sở hữu code và IP không?', 'Có. Mọi thứ chúng tôi làm cho bạn đều thuộc về bạn — không khóa chân.'],
    ['Do you work with clients outside Vietnam?', 'Yes — we work in English and Vietnamese, GMT+7, with overlap for EU and US mornings.',
      'Có làm với khách ngoài Việt Nam không?', 'Có — chúng tôi làm việc bằng tiếng Anh và tiếng Việt, múi giờ GMT+7, trùng giờ với buổi sáng ở châu Âu và Mỹ.'],
  ];
  return {
    '@type': 'FAQPage', '@id': `${abs(local(lang, PATHS.contact))}#faq`, inLanguage: lang,
    mainEntity: qa.map(([qe, ae, qv, av]) => ({
      '@type': 'Question', name: t(lang, qe, qv),
      acceptedAnswer: { '@type': 'Answer', text: t(lang, ae, av) },
    })),
  };
}

export function pageGraph(lang: Lang, page: PageKey, title: string, description: string) {
  const url = abs(local(lang, PATHS[page]));
  const webpage: Record<string, unknown> = {
    '@type': PAGE_TYPE[page], '@id': `${url}#webpage`, url, name: title, description,
    inLanguage: lang, isPartOf: { '@id': WEBSITE }, about: { '@id': ORG },
    breadcrumb: { '@id': `${url}#breadcrumb` },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/assets/og.png` },
  };
  const extra: object[] = [];
  if (page === 'home') webpage.mainEntity = { '@id': ORG };
  if (page === 'about') { webpage.mainEntity = { '@id': ORG }; }
  if (page === 'services') { extra.push(...servicesNodes(lang)); webpage.mainEntity = { '@id': `${url}#catalog` }; }
  if (page === 'shopify') extra.push(...shopifyNodes(lang));
  if (page === 'products' || page === 'home') extra.push(...products(lang));
  if (page === 'products') webpage.mainEntity = {
    '@type': 'ItemList',
    itemListElement: ['qone', 'qsortby', 'qpushly', 'qprive'].map((id, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@id': `${SITE}/#${id}` } })),
  };
  if (page === 'journal') { extra.push(blog(lang)); webpage.mainEntity = { '@id': `${url}#blog` }; }
  if (page === 'article') { extra.push(article(lang), blog(lang)); webpage.mainEntity = { '@id': `${url}#article` }; }
  if (page === 'contact') extra.push(faq(lang));
  if (page === 'about' || page === 'article' || page === 'home') extra.push(founder(lang));
  else extra.push({ '@type': 'Person', '@id': FOUNDER, name: 'Quang Dinh' });

  return {
    '@context': 'https://schema.org',
    '@graph': [organization(lang), website(), webpage, breadcrumb(lang, page), ...extra],
  };
}
