import type {
  BulkInquiry,
  CertificateItem,
  ContactMessage,
  CustomerRecord,
  CustomLabelRequest,
  FaqItem,
  GalleryItem,
  NavbarSocialItem,
  NavLinkItem,
  NewsArticle,
  OrderRecord,
  Product,
  SiteSettings,
  TeamMember,
} from '../types/loop';

export const DEFAULT_ABOUT_DROPDOWN_ITEMS: NavLinkItem[] = [
  { id: 'about-overview', label: 'About Us', to: '/about', is_visible: true },
  { id: 'about-team', label: 'Our Team', to: '/team', is_visible: true },
];

export const DEFAULT_NAV_ITEMS: NavLinkItem[] = [
  { id: 'nav-home', label: 'Home', to: '/', is_visible: true },
  {
    id: 'nav-about',
    label: 'About Us',
    to: '/about',
    is_visible: true,
    children: DEFAULT_ABOUT_DROPDOWN_ITEMS,
  },
  { id: 'nav-products', label: 'Our Products', to: '/products', is_visible: true },
  { id: 'nav-quality', label: 'Quality Assurance', to: '/quality', is_visible: true },
  { id: 'nav-solutions', label: 'Business Solutions', to: '/solutions', is_visible: true },
  { id: 'nav-custom-label', label: 'Custom Label', to: '/custom-label', is_visible: true },
  { id: 'nav-bulk-order', label: 'Bulk Order', to: '/bulk-order', is_visible: true },
];

export const DEFAULT_MORE_NAV_ITEMS: NavLinkItem[] = [
  { id: 'more-news', label: 'News & Media', to: '/news', is_visible: true },
  { id: 'more-faq', label: 'FAQs', to: '/faq', is_visible: true },
  { id: 'more-certificates', label: 'Certificates', to: '/certificates', is_visible: true },
  { id: 'more-contact', label: 'Contact Us', to: '/contact', is_visible: true },
];

export const DEFAULT_NAVBAR_SOCIALS: NavbarSocialItem[] = [
  { id: 'soc-fb', platform: 'facebook', url: 'https://facebook.com', is_active: true },
  { id: 'soc-wa', platform: 'whatsapp', url: '8801700000000', is_active: true },
  { id: 'soc-ig', platform: 'instagram', url: 'https://instagram.com', is_active: true },
  { id: 'soc-li', platform: 'linkedin', url: 'https://linkedin.com', is_active: true },
  { id: 'soc-yt', platform: 'youtube', url: 'https://youtube.com', is_active: false },
];

export const DEFAULT_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Arifur Rahman',
    role: 'Founder & Brand Lead',
    bio: 'Leads brand strategy, quality partnerships, and direct client service across Bangladesh.',
    photo_url: '',
    is_active: true,
    facebook_url: 'https://facebook.com',
    facebook_active: true,
    whatsapp_number: '8801700000000',
    whatsapp_active: true,
    instagram_url: 'https://instagram.com',
    instagram_active: false,
    linkedin_url: 'https://linkedin.com',
    linkedin_active: true,
  },
  {
    id: 'team-2',
    name: 'Nusrat Jahan',
    role: 'Corporate & Custom Label Lead',
    bio: 'Coordinates corporate bulk supply, hospitality hydration accounts, and custom-label proofs.',
    photo_url: '',
    is_active: true,
    facebook_url: 'https://facebook.com',
    facebook_active: false,
    whatsapp_number: '8801700000000',
    whatsapp_active: true,
    instagram_url: 'https://instagram.com',
    instagram_active: true,
    linkedin_url: 'https://linkedin.com',
    linkedin_active: true,
  },
  {
    id: 'team-3',
    name: 'Tariqul Islam',
    role: 'Quality & Operations Coordinator',
    bio: 'Oversees production partner scheduling, hygiene compliance documentation, and timely delivery.',
    photo_url: '',
    is_active: true,
    facebook_url: 'https://facebook.com',
    facebook_active: true,
    whatsapp_number: '8801700000000',
    whatsapp_active: true,
    instagram_url: '',
    instagram_active: false,
    linkedin_url: 'https://linkedin.com',
    linkedin_active: true,
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-250ml',
    slug: 'loop-250ml',
    name: 'LOOP 250ml Compact Bottle',
    size_label: '250ml',
    volume_ml: 250,
    short_description: 'Single-serve compact bottle suited for conferences, hospitality reception, and private events.',
    description:
      'Designed for boardrooms, seminars, flights, and catered receptions where single-serving portion convenience reduces waste. Packaging configuration and pricing are managed by our sales team.',
    packaging_info: 'Case configuration editable in Admin (standard event pack)',
    price_bdt: null,
    price_display: 'Request quote / Configurable in Admin',
    is_available: true,
    is_featured: false,
    image_url: '/src/assets/images/product_500ml_bottle_1797190448965.jpg',
    sort_order: 1,
  },
  {
    id: 'prod-500ml',
    slug: 'loop-500ml',
    name: 'LOOP 500ml Everyday Hydration',
    size_label: '500ml',
    volume_ml: 500,
    short_description: 'Our signature everyday bottle for corporate offices, retail, cafes, and on-the-go hydration.',
    description:
      'The flagship LOOP 500ml bottle balances portability with crisp everyday hydration. Available in standard LOOP branding or customized with your organization’s label for events and hospitality.',
    packaging_info: 'Case configuration editable in Admin',
    price_bdt: null,
    price_display: 'Request quote / Configurable in Admin',
    is_available: true,
    is_featured: true,
    image_url: '/src/assets/images/product_500ml_bottle_1797190448965.jpg',
    sort_order: 2,
  },
  {
    id: 'prod-1l',
    slug: 'loop-1-liter',
    name: 'LOOP 1 Liter Table & Desk Bottle',
    size_label: '1 Liter',
    volume_ml: 1000,
    short_description: 'Generous 1 Liter format tailored for restaurant dining tables, hotel rooms, and full-day desks.',
    description:
      'Sized for extended workdays, fine-dining table service, and hotel guest rooms across Bangladesh. Available for scheduled recurring deliveries and bulk commercial supply.',
    packaging_info: 'Case configuration editable in Admin',
    price_bdt: null,
    price_display: 'Request quote / Configurable in Admin',
    is_available: true,
    is_featured: true,
    image_url: '/src/assets/images/product_1l_bottle_1797190448998.jpg',
    sort_order: 3,
  },
  {
    id: 'prod-1-5l',
    slug: 'loop-1-5-liter',
    name: 'LOOP 1.5 Liter Family & Travel Bottle',
    size_label: '1.5 Liter',
    volume_ml: 1500,
    short_description: 'Extended hydration format suited for households, travel, and shared dining tables.',
    description:
      'Built for shared tables, transit, and household consumption when a larger single-bottle volume is preferred. Configurable case pricing and scheduled delivery options available.',
    packaging_info: 'Case configuration editable in Admin',
    price_bdt: null,
    price_display: 'Request quote / Configurable in Admin',
    is_available: true,
    is_featured: false,
    image_url: '/src/assets/images/product_1l_bottle_1797190448998.jpg',
    sort_order: 4,
  },
  {
    id: 'prod-5l',
    slug: 'loop-5-liter',
    name: 'LOOP 5 Liter Carry Pack',
    size_label: '5 Liter',
    volume_ml: 5000,
    short_description: 'Ergonomic 5 Liter pack with integrated handle for homes, executive suites, and pantry supply.',
    description:
      'High-volume sealed 5 Liter container designed with a sturdy carry grip for effortless pouring in offices, residences, and hospitality kitchens.',
    packaging_info: 'Single unit or multi-pack configuration editable in Admin',
    price_bdt: null,
    price_display: 'Request quote / Configurable in Admin',
    is_available: true,
    is_featured: true,
    image_url: '/src/assets/images/product_5l_bottle_1797190449693.jpg',
    sort_order: 5,
  },
];

export const SEED_SETTINGS: SiteSettings = {
  brand_name: 'LOOP Drinking Water',
  tagline: 'Pure Refreshment. Endless Possibilities.',
  logo_url: '',
  footer_logo_url: '',
  nav_items: DEFAULT_NAV_ITEMS,
  more_nav_items: DEFAULT_MORE_NAV_ITEMS,
  navbar_more_label: 'More',
  navbar_cta_label: 'Order Now',
  navbar_cta_visible: true,
  navbar_socials: DEFAULT_NAVBAR_SOCIALS,
  team_hero_title: 'Meet the Team Behind LOOP Drinking Water',
  team_hero_subtitle:
    'Dedicated specialists overseeing brand stewardship, quality compliance, custom-label coordination, and reliable nationwide supply.',
  team_members: DEFAULT_TEAM_MEMBERS,
  hero_headline: 'Refresh Your World with LOOP.',
  hero_subheadline:
    'Clean, dependable bottled drinking water across Bangladesh—available in standard LOOP packaging or customized with your brand label for corporate events, hospitality, and daily supply.',
  hero_image_url: '/src/assets/images/hero_loop_water_1797190448512.jpg',
  why_choose_title: 'Focused on Clean Presentation, Direct Care, and Quality Oversight',
  why_choose_subtitle:
    'LOOP pairs dedicated brand management and responsive customer service with specialized bottling manufacturing—ensuring every standard and custom-labeled order receives consistent attention.',
  why_choose_points: [
    {
      id: 'wc-1',
      title: '01. Modern Bottling & Hygiene Standards',
      description:
        'Produced through our dedicated manufacturing partner under structured purification and sealed packaging protocols.',
    },
    {
      id: 'wc-2',
      title: '02. Tailored Custom-Label Capabilities',
      description:
        'Present your own brand, restaurant identity, conference theme, or wedding monogram on clean crystal-clear bottles.',
    },
    {
      id: 'wc-3',
      title: '03. Transparent Quality Documentation',
      description:
        'Official testing reports and compliance certificates are published strictly upon verification via our Quality Assurance portal.',
    },
  ],
  quality_preview_image: '/src/assets/images/quality_lab_facility_1797190450254.jpg',
  quality_preview_title: 'Quality & Safety Commitment',
  quality_preview_desc:
    'Every stage from bottle sanitization to tamper-evident sealing is overseen to support safe, clean hydration. Verified compliance records can be reviewed on our Quality Assurance page.',
  custom_promo_title: 'Your Brand on Every Bottle',
  custom_promo_desc:
    'Elevate hospitality tables, corporate boardrooms, conferences, restaurants, and private celebrations with customized bottled water featuring your logo and event typography.',
  custom_promo_image: '/src/assets/images/custom_label_bottles_1797190449859.jpg',
  custom_promo_highlights: [
    {
      id: 'cp-1',
      title: 'Corporate & Conferences',
      description: 'Branded bottles for meetings, seminars, and summits.',
    },
    {
      id: 'cp-2',
      title: 'Hotels, Cafes & Weddings',
      description: 'Distinctive guest-room, dining, and reception editions.',
    },
  ],
  bulk_cta_title: 'Need Scheduled Bulk Deliveries for Your Organization?',
  bulk_cta_desc:
    'Submit a bulk supply inquiry for offices, institutions, hotels, or events. Our direct distribution team coordinates volume pricing and punctual delivery without third-party dealer intermediaries.',
  brand_story_summary:
    'LOOP Drinking Water focuses on brand stewardship, bespoke bottle labeling, responsive customer care, and reliable delivery across Bangladesh—working alongside a dedicated water manufacturing partner committed to modern hygiene and quality control.',
  about_story_full:
    'LOOP Drinking Water was established in Bangladesh to bring modern presentation, consistent customer service, and tailored bottle branding to everyday hydration. Rather than operating an isolated factory, LOOP collaborates with a specialized water manufacturing partner responsible for purification and bottling operations, while LOOP independently leads product branding, custom-label fulfillment, commercial sales, customer relationships, and distribution.',
  about_partnership_title: 'Partnership-Based Operational Model',
  about_partnership_text:
    'LOOP collaborates with an established water manufacturing partner that focuses on water production and bottling operations. LOOP independently manages brand positioning, customized label coordination, marketing, direct sales, client relationships, and order distribution—maintaining full accountability to our customers while respecting partner confidentiality.',
  about_image_url: '/src/assets/images/hero_loop_water_1797190448512.jpg',
  about_vision:
    'To become Bangladesh’s most trusted modern hydration brand for individuals, businesses, and memorable occasions—delivering clarity in every bottle and dependability in every relationship.',
  about_mission:
    'To provide clean, reliably packaged drinking water and bespoke custom-labeled bottle solutions through disciplined quality oversight, transparent communication, and punctual delivery.',
  about_commitments: [
    {
      id: 'ac-1',
      title: 'Clean Design & Modern Reliability',
      description:
        'Every bottle reflects crisp aesthetic discipline—suitable for boardrooms, dining tables, and personal hydration.',
    },
    {
      id: 'ac-2',
      title: 'Direct Customer Relationships',
      description:
        'We work directly with corporate buyers, hospitality venues, event organizers, and individual households rather than appointing third-party dealers or franchises.',
    },
    {
      id: 'ac-3',
      title: 'Verified Transparency',
      description:
        'We only publish confirmed company details, verified testing reports, and genuine client records uploaded by our team.',
    },
  ],
  quality_hero_title: 'Water Quality Commitment & Verified Compliance Records',
  quality_hero_subtitle:
    'LOOP Drinking Water is committed to factual transparency. Verified laboratory reports and regulatory certificates are published here directly by our administration team—never using unverified claims or placeholder lab statistics.',
  quality_facility_image: '/src/assets/images/quality_lab_facility_1797190450254.jpg',
  quality_process_title: 'Purification, Hygiene & Quality Control Framework',
  quality_process_desc:
    'Working alongside our dedicated water manufacturing partner, production follows structured multi-stage filtration, bottle sanitization, automated filling, and tamper-evident sealing practices.',
  quality_steps: [
    {
      id: 'qs-1',
      step: '01. Multi-Stage Filtration',
      description: 'Sediment, carbon, and membrane purification stages overseen at the partner plant.',
    },
    {
      id: 'qs-2',
      step: '02. Automated Bottling Hygiene',
      description: 'Enclosed filling environment minimizing manual contact prior to sealing.',
    },
    {
      id: 'qs-3',
      step: '03. Batch Quality Checks',
      description: 'Routine batch checks conducted before dispatch and distribution.',
    },
    {
      id: 'qs-4',
      step: '04. Sealed Packaging Integrity',
      description: 'Tamper-evident caps and clean outer case handling during transit.',
    },
  ],
  solutions_hero_title: 'Hydration & Custom Bottle Solutions for Every Organization',
  solutions_hero_subtitle:
    'Whether you need recurring office stock or bespoke private-label bottles for guests, LOOP serves commercial buyers directly with clear timelines and dedicated support.',
  business_solutions: [
    {
      id: 'sol-1',
      icon_key: 'building',
      title: 'Corporate Offices',
      description:
        'Scheduled weekly or monthly deliveries of 500ml, 1 Liter, and 5 Liter packs for employee desks, reception lounges, and executive meeting rooms.',
      action_label: 'Request Bulk Supply',
      action_to: '/bulk-order',
    },
    {
      id: 'sol-2',
      icon_key: 'coffee',
      title: 'Restaurants and Cafes',
      description:
        'Clean 500ml and 1 Liter table-ready bottles—available in standard LOOP labels or co-branded with your restaurant’s visual identity.',
      action_label: 'Custom Label Inquiry',
      action_to: '/custom-label',
    },
    {
      id: 'sol-3',
      icon_key: 'hotel',
      title: 'Hotels and Resorts',
      description:
        'Consistent guest-room, poolside, and banquet hydration with tailored label design options suited for premium hospitality standards.',
      action_label: 'Custom Label Inquiry',
      action_to: '/custom-label',
    },
    {
      id: 'sol-4',
      icon_key: 'heart',
      title: 'Weddings and Private Events',
      description:
        'Personalized 250ml or 500ml bottles featuring couple monograms, wedding dates, or family emblems delivered directly to your venue.',
      action_label: 'Customize Event Bottles',
      action_to: '/custom-label',
    },
    {
      id: 'sol-5',
      icon_key: 'presentation',
      title: 'Corporate Conferences',
      description:
        'Compact 250ml and 500ml single-serve bottles tailored for seminars, summits, trade expos, and annual general meetings.',
      action_label: 'Plan Conference Supply',
      action_to: '/custom-label',
    },
    {
      id: 'sol-6',
      icon_key: 'graduation',
      title: 'Institutional Supply',
      description:
        'Dependable bulk water supply for universities, training centers, clinics, and non-profit campuses across Bangladesh.',
      action_label: 'Request Institutional Quote',
      action_to: '/bulk-order',
    },
    {
      id: 'sol-7',
      icon_key: 'calendar',
      title: 'Event Management Companies',
      description:
        'Dedicated timeline coordination for agencies managing corporate launches, concerts, and hospitality activations requiring branded or unbranded stock.',
      action_label: 'Coordinate Event Order',
      action_to: '/bulk-order',
    },
    {
      id: 'sol-8',
      icon_key: 'store',
      title: 'Retail and Commercial Businesses',
      description:
        'Direct commercial supply of standard LOOP bottled water across 250ml to 5L sizes for retail counters and commercial premises.',
      action_label: 'Submit Order Inquiry',
      action_to: '/bulk-order',
    },
  ],
  solutions_cta_title: 'Looking for an Immediate Standard Delivery?',
  solutions_cta_desc:
    'Place a quick case inquiry directly or talk to our commercial desk for recurring supply schedules.',
  custom_label_hero_title: 'Customize Your Bottle with Your Brand Identity',
  custom_label_hero_subtitle:
    'Offer clean drinking water dressed with your corporate logo, hotel emblem, restaurant visual style, or wedding monogram. Upload your artwork below and our labeling desk will prepare a tailored quotation and proof.',
  custom_label_hero_image: '/src/assets/images/custom_label_bottles_1797190449859.jpg',
  custom_label_steps: [
    {
      id: 'cls-1',
      num: '01.',
      title: 'Submit Specifications',
      description:
        'Choose bottle size, quantity, delivery date, and upload your logo or label layout.',
    },
    {
      id: 'cls-2',
      num: '02.',
      title: 'Artwork & Quote Review',
      description:
        'Our design and sales coordinator reviews print readiness and sends a formal quote.',
    },
    {
      id: 'cls-3',
      num: '03.',
      title: 'Approval & Labeling',
      description:
        'Once you sign off on the label proof, bottles are labeled and packed for your order.',
    },
    {
      id: 'cls-4',
      num: '04.',
      title: 'Scheduled Delivery',
      description:
        'Delivered directly to your office, hotel, restaurant, or event venue on schedule.',
    },
  ],
  custom_label_event_types: [
    'Corporate Office / Conference',
    'Hotel / Resort',
    'Restaurant / Cafe',
    'Wedding / Private Event',
    'Educational / Institutional',
    'Event Management Agency',
    'Retail / Commercial Brand',
  ],
  bulk_hero_title: 'Direct Bulk Orders for Organizations & Events',
  bulk_hero_subtitle:
    'Request high-volume pricing and scheduled deliveries directly from LOOP Drinking Water. Ideal for workplaces, schools, hospitality groups, and large functions.',
  bulk_sidebar_title: 'Direct Commercial Coordination',
  bulk_sidebar_desc:
    'LOOP coordinates bulk supply directly with your procurement or operations lead—no dealer registrations or third-party distribution layers required.',
  bulk_sidebar_bullets: [
    'Single-event and recurring supply schedules',
    'Mixed bottle formats (250ml to 5 Liter)',
    'Direct coordination via phone, email, or WhatsApp',
  ],
  contact_phone: '+880 1XXX-XXXXXX (Placeholder — Update in Admin)',
  contact_email: 'contact@loopdrinkingwater.example (Placeholder)',
  office_address: 'Corporate Office Address Placeholder, Dhaka, Bangladesh (Editable in Admin)',
  whatsapp_number: '8801700000000',
  map_embed_note: 'Office coordinates / Google Maps embed pending verified office location update.',
  map_embed_url: '',
  contact_inquiry_options: [
    'General Inquiry',
    'Standard Order & Delivery',
    'Custom Label Bottles',
    'Corporate / Bulk Supply',
    'Hospitality & Events',
  ],
  facebook_url: 'https://facebook.com',
  instagram_url: 'https://instagram.com',
  linkedin_url: 'https://linkedin.com',
  seo_title: 'LOOP Drinking Water | Pure Refreshment. Endless Possibilities.',
  seo_description:
    'LOOP Drinking Water in Bangladesh — bottled drinking water in 250ml to 5L formats, corporate bulk supply, and custom-labeled bottled water.',
  testimonials: [
    {
      id: 'demo-t1',
      quote:
        'Sample Demo Review: Switching our conference rooms to custom-labeled 500ml bottles gave our corporate summit a cohesive, polished table presentation with punctual Dhaka delivery.',
      author_name: 'Sample Client Name',
      role: 'Operations Coordinator (Demo Entry)',
      organization: 'Example Corporate Group, Dhaka',
    },
    {
      id: 'demo-t2',
      quote:
        'Sample Demo Review: Having a single point of contact for weekly 1 Liter table bottles and custom reception water simplified our restaurant beverage procurement.',
      author_name: 'Sample Hospitality Partner',
      role: 'Procurement Lead (Demo Entry)',
      organization: 'Example Bistro & Cafe, Banani',
    },
    {
      id: 'demo-t3',
      quote:
        'Sample Demo Review: Our wedding reception bottles arrived neatly boxed and cleanly labeled with our monogram exactly on schedule.',
      author_name: 'Sample Event Host',
      role: 'Private Event Client (Demo Entry)',
      organization: 'Dhaka Reception',
    },
  ],
  privacy_policy_text:
    'Placeholder Policy Notice: This Privacy Policy outlines how LOOP Drinking Water handles inquiry contact details, uploaded custom label artwork, and order information submitted through this website. Final legal text should be reviewed by qualified counsel and updated by the site administrator prior to public launch.\n\n1. Information Collected: When you submit an order inquiry, bulk order request, custom label request, or contact form, we collect the name, organization, phone number, email address, delivery location, and any artwork files you choose to upload.\n\n2. Purpose of Use: Information is used solely to prepare quotations, produce requested custom labels, coordinate deliveries, and respond to customer inquiries.\n\n3. File Uploads: Uploaded company logos and label artworks are stored for order review and production preparation and are not shared publicly.\n\n4. Contact for Data Requests: Update or remove submitted information by contacting the administrator using the official contact details listed on the Contact Us page.',
  terms_text:
    'Placeholder Terms & Conditions: These Terms govern standard order inquiries, bulk supply requests, and custom-labeled bottle orders placed with LOOP Drinking Water. Final commercial terms should be reviewed by legal counsel and updated via the Admin Dashboard.\n\n1. Order Inquiries & Confirmation: Submitting a website form creates an order or quotation inquiry. Orders are confirmed only after specification, quantity, pricing, and delivery schedule review with our sales team.\n\n2. Custom Label Orders: Customers are responsible for ensuring they hold rights to any logos, trademarks, or artwork submitted for custom bottle labeling.\n\n3. Delivery & Scheduling: Delivery timelines depend on order volume, customization requirements, and destination within Bangladesh.\n\n4. Payment Terms: Accepted payment methods and invoicing terms are communicated upon order confirmation. No online card payment is collected directly through this website unless configured.',
};

export const SEED_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    slug: 'introducing-custom-label-hydration-for-bangladesh-events',
    title: 'Introducing Bespoke Custom-Label Bottles for Corporate & Private Events',
    category: 'Campaigns',
    excerpt:
      'Businesses, hotels, and wedding hosts across Bangladesh can now request tailored bottle labels paired with LOOP drinking water.',
    content:
      'LOOP Drinking Water now offers streamlined custom-label bottle ordering for corporate conferences, hospitality venues, restaurants, and milestone celebrations.\n\nOrganizations can choose between 250ml, 500ml, and 1 Liter formats, upload their logo or print-ready artwork online, and coordinate delivery schedules directly with our team.\n\nNote: Sample announcement content — editable from the Admin Dashboard.',
    image_url: '/src/assets/images/custom_label_bottles_1797190449859.jpg',
    published_at: '2026-11-15',
    is_published: true,
  },
  {
    id: 'news-2',
    slug: 'consistent-bulk-hydration-supply-for-dhaka-offices',
    title: 'Scheduled Bulk Hydration Supply for Offices and Institutions',
    category: 'Business Solutions',
    excerpt:
      'Dedicated bulk order scheduling helps workplaces and institutions maintain uninterrupted bottled water availability.',
    content:
      'Through our Bulk Order desk, corporate offices, schools, clinics, and event organizers can plan single-event deliveries or recurring monthly schedules across 250ml, 500ml, 1L, 1.5L, and 5L formats.\n\nOur direct sales model ensures clear communication from initial inquiry through final delivery.\n\nNote: Sample announcement content — editable from the Admin Dashboard.',
    image_url: '/src/assets/images/hero_loop_water_1797190448512.jpg',
    published_at: '2026-10-28',
    is_published: true,
  },
  {
    id: 'news-3',
    slug: 'quality-transparency-and-document-portal',
    title: 'Quality Transparency: Dedicated Compliance & Testing Portal',
    category: 'Quality Assurance',
    excerpt:
      'Our Quality Assurance page is structured to host verified laboratory reports and regulatory certificates as they are published.',
    content:
      'Trustworthy drinking water begins with transparency. LOOP maintains a dedicated Quality Assurance section where verified laboratory analysis reports and compliance certificates are uploaded directly by our administration team—never using unverified claims.\n\nNote: Sample announcement content — editable from the Admin Dashboard.',
    image_url: '/src/assets/images/quality_lab_facility_1797190450254.jpg',
    published_at: '2026-10-05',
    is_published: true,
  },
];

export const SEED_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Product Sizes',
    question: 'What bottle sizes does LOOP Drinking Water offer?',
    answer:
      'LOOP offers 250ml, 500ml, 1 Liter, 1.5 Liter, and 5 Liter formats to cover personal hydration, dining tables, corporate meetings, and household/pantry use.',
    sort_order: 1,
  },
  {
    id: 'faq-2',
    category: 'Custom Labels',
    question: 'How does the Custom Label service work?',
    answer:
      'Submit your company name, bottle size preference (such as 250ml or 500ml), required quantity, delivery date, and upload your logo or label artwork on the Custom Label page. Our team reviews your submission, shares a mockup/quotation, and schedules production once approved.',
    sort_order: 2,
  },
  {
    id: 'faq-3',
    category: 'Bulk Supply',
    question: 'Do you appoint dealers or franchise distributors through this website?',
    answer:
      'No. LOOP manages its own branding, marketing, sales, and customer relationships directly and does not offer dealer registrations or franchise partnerships through this platform.',
    sort_order: 3,
  },
  {
    id: 'faq-4',
    category: 'Ordering & Delivery',
    question: 'How are orders and deliveries confirmed?',
    answer:
      'After submitting an Order Now, Bulk Order, or Custom Label inquiry, our sales desk contacts you via phone, email, or WhatsApp to confirm unit pricing, delivery timeline, and dispatch details.',
    sort_order: 4,
  },
  {
    id: 'faq-5',
    category: 'Payment',
    question: 'What payment options are available?',
    answer:
      'Payment terms (such as cash on delivery, bank transfer, or corporate invoicing for verified accounts) are finalized directly with our sales team upon order confirmation.',
    sort_order: 5,
  },
  {
    id: 'faq-6',
    category: 'Product Quality',
    question: 'Where can I view water quality certificates and lab reports?',
    answer:
      'Official certificates and laboratory reports are hosted on our Quality Assurance page once uploaded by our administration team.',
    sort_order: 6,
  },
];

export const SEED_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'LOOP Signature Bottle Lineup',
    media_type: 'photo',
    media_url: '/src/assets/images/hero_loop_water_1797190448512.jpg',
    caption: 'Clean presentation designed for modern hospitality and workplaces.',
    sort_order: 1,
  },
  {
    id: 'gal-2',
    title: 'Custom Private-Label Editions',
    media_type: 'photo',
    media_url: '/src/assets/images/custom_label_bottles_1797190449859.jpg',
    caption: 'Bespoke label applications for hotels, summits, and weddings.',
    sort_order: 2,
  },
  {
    id: 'gal-3',
    title: 'Partner Bottling & Hygiene Environment',
    media_type: 'photo',
    media_url: '/src/assets/images/quality_lab_facility_1797190450254.jpg',
    caption: 'Automated stainless-steel filtration and filling line imagery.',
    sort_order: 3,
  },
  {
    id: 'gal-4',
    title: '5 Liter Pantry & Household Pack',
    media_type: 'photo',
    media_url: '/src/assets/images/product_5l_bottle_1797190449693.jpg',
    caption: 'Ergonomic grip packaging for convenient daily pouring.',
    sort_order: 4,
  },
];

export const SEED_CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-1',
    title: 'BSTI Product Certification Document',
    issuing_body: 'Bangladesh Standards & Testing Institution (Placeholder)',
    status_label: 'Pending Upload',
    file_url: null,
    notes: 'Placeholder slot — upload verified PDF or scan via Admin Dashboard -> Content Management.',
    updated_at: '2026-11-01',
  },
  {
    id: 'cert-2',
    title: 'Laboratory Water Quality Analysis Report',
    issuing_body: 'Accredited Testing Laboratory (Placeholder)',
    status_label: 'Pending Upload',
    file_url: null,
    notes: 'Placeholder slot — laboratory test parameters will appear once verified report is uploaded.',
    updated_at: '2026-11-01',
  },
  {
    id: 'cert-3',
    title: 'Partner Facility Hygiene & Food Safety Record',
    issuing_body: 'Manufacturing Quality Assurance (Placeholder)',
    status_label: 'Pending Upload',
    file_url: null,
    notes: 'Placeholder slot — compliance documentation managed internally without disclosing confidential agreements.',
    updated_at: '2026-11-01',
  },
];

export const SEED_ORDERS: OrderRecord[] = [
  {
    id: 'ord-demo-1',
    reference_code: 'LOOP-ORD-1024',
    customer_name: 'Tariqul Islam (Demo)',
    company_name: 'Crescent Advisory Ltd.',
    email: 'procurement@example.com',
    phone: '+880 1700-000101',
    delivery_address: 'House 14, Road 11, Banani',
    delivery_city: 'Dhaka',
    items: [
      {
        product_id: 'prod-500ml',
        product_name: 'LOOP 500ml Everyday Hydration',
        size_label: '500ml',
        quantity: 20,
        unit_price_bdt: null,
      },
    ],
    total_cases: 20,
    estimated_total_bdt: null,
    notes: 'Demo sample order for boardroom restock.',
    status: 'new',
    delivery_status: 'pending',
    internal_notes: 'Sample demo entry — editable or removable in Admin.',
    created_at: '2026-12-10T09:30:00.000Z',
    updated_at: '2026-12-10T09:30:00.000Z',
  },
  {
    id: 'ord-demo-2',
    reference_code: 'LOOP-ORD-1023',
    customer_name: 'Nusrat Jahan (Demo)',
    company_name: 'Harbor View Bistro',
    email: 'supply@example.com',
    phone: '+880 1800-000202',
    delivery_address: 'Plot 22, Gulshan Avenue',
    delivery_city: 'Dhaka',
    items: [
      {
        product_id: 'prod-1l',
        product_name: 'LOOP 1 Liter Table & Desk Bottle',
        size_label: '1 Liter',
        quantity: 15,
        unit_price_bdt: null,
      },
    ],
    total_cases: 15,
    estimated_total_bdt: null,
    notes: 'Morning delivery preferred before 11:00 AM.',
    status: 'confirmed',
    delivery_status: 'scheduled',
    internal_notes: 'Sample demo entry.',
    created_at: '2026-12-08T14:15:00.000Z',
    updated_at: '2026-12-09T10:00:00.000Z',
  },
];

export const SEED_CUSTOM_LABELS: CustomLabelRequest[] = [
  {
    id: 'lbl-demo-1',
    reference_code: 'LOOP-LBL-301',
    customer_name: 'Farhan Ahmed (Demo)',
    business_name: 'Apex Fintech Summit Dhaka',
    email: 'events@example.com',
    phone: '+880 1900-000303',
    bottle_size: '500ml',
    quantity: 1200,
    event_or_business_type: 'Corporate Conference',
    delivery_location: 'Bashundhara Convention City, Dhaka',
    required_delivery_date: '2027-01-18',
    logo_file_name: 'demo-summit-logo.svg',
    label_design_name: 'demo-label-brief.pdf',
    additional_instructions: 'Prefer clean white background with deep navy monogram.',
    status: 'design_review',
    internal_notes: 'Sample demo custom label inquiry.',
    created_at: '2026-12-11T11:20:00.000Z',
    updated_at: '2026-12-11T15:10:00.000Z',
  },
];

export const SEED_BULK_INQUIRIES: BulkInquiry[] = [
  {
    id: 'blk-demo-1',
    reference_code: 'LOOP-BLK-501',
    contact_name: 'Mahmudul Hasan (Demo)',
    organization_name: 'Eastern Medical College Campus',
    email: 'admin@example.edu.bd',
    phone: '+880 1600-000404',
    product_selection: 'LOOP 500ml & 5 Liter',
    quantity: 150,
    delivery_location: 'Uttara Sector 11, Dhaka',
    preferred_delivery_date: '2027-01-05',
    special_instructions: 'Monthly recurring campus supply inquiry.',
    status: 'quoted',
    internal_notes: 'Sample demo bulk inquiry.',
    created_at: '2026-12-09T08:45:00.000Z',
    updated_at: '2026-12-10T12:00:00.000Z',
  },
];

export const SEED_CONTACTS: ContactMessage[] = [
  {
    id: 'msg-demo-1',
    name: 'Samira Rahman (Demo)',
    company: 'Veranda Boutique Hotel',
    email: 'concierge@example.com',
    phone: '+880 1700-000505',
    inquiry_type: 'Hospitality & Custom Label',
    message: 'Looking for sample pricing on 500ml custom-labeled bottles for guest rooms.',
    status: 'unread',
    created_at: '2026-12-11T16:05:00.000Z',
  },
];

export const SEED_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'cust-demo-1',
    name: 'Tariqul Islam (Demo)',
    company_name: 'Crescent Advisory Ltd.',
    email: 'procurement@example.com',
    phone: '+880 1700-000101',
    address: 'House 14, Road 11, Banani',
    city: 'Dhaka',
    notes: 'Recurring office hydration prospect (Demo).',
    created_at: '2026-12-10T09:30:00.000Z',
  },
  {
    id: 'cust-demo-2',
    name: 'Nusrat Jahan (Demo)',
    company_name: 'Harbor View Bistro',
    email: 'supply@example.com',
    phone: '+880 1800-000202',
    address: 'Plot 22, Gulshan Avenue',
    city: 'Dhaka',
    notes: 'Restaurant table water account (Demo).',
    created_at: '2026-12-08T14:15:00.000Z',
  },
];
