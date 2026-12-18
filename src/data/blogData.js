export const LINKEDIN_PROFILE_URL = 'https://www.linkedin.com/in/hamim-reja-a2ba42279/';
export const LINKEDIN_POSTS_URL = 'https://www.linkedin.com/in/hamim-reja-a2ba42279/recent-activity/all/';
export const GITHUB_PROFILE_URL = 'https://github.com/hamimreja-404';

export const BLOG_POSTS = [
  {
    id: 'digital-nimantran-organic-growth',
    slug: 'scaling-digital-nimantran-to-4000-users-zero-ads',
    index: '01',
    tag: 'Startup & Product',
    readTime: '5 min read',
    publishedOn: '2026-11-10',
    dateLabel: 'Nov 2026',
    title: 'Scaling Digital Nimantran to 4,000+ Users & 15+ Paying Clients with ₹0 Ad Spend',
    excerpt:
      'How culturally specific UX, Next.js server-side rendering, fast WhatsApp link previews, and real-time RSVP tracking turned a local cultural niche into a profitable SaaS.',
    coverImage: '/Projects/DigitalNimantran/1.webp',
    imageAlt: 'Digital Nimantran Bengali wedding invitation SaaS built by Hamim Reja',
    linkedinUrl: LINKEDIN_POSTS_URL,
    takeaways: [
      'Designing ritual-first Bengali & English templates instead of generic western layouts',
      'Optimizing Open Graph metadata and mobile media loading for instant WhatsApp sharing',
      'Building automated RSVP pipelines and venue Google Maps integration in Next.js + MongoDB',
    ],
    sections: [
      {
        heading: 'Finding the Product Gap',
        body: 'Generic invitation builders completely ignored Bengali wedding rituals like Gaye Holud and Bou Bhaat, forcing families to send messy WhatsApp text walls and photos of printed cards. Building specifically for that cultural workflow immediately differentiated the product.',
      },
      {
        heading: 'Architecture & Technical SEO',
        body: 'Using Next.js SSR, MongoDB, and Vercel Edge caching kept initial page loads fast even on budget mobile connections. Clean Open Graph tags made every shared WhatsApp invite render as a crisp preview card, driving organic word-of-mouth referrals across 4,000+ visitors.',
      },
    ],
  },
  {
    id: 'drishti-edge-ai-48ms',
    slug: 'drishti-offline-edge-ai-smart-glasses-48ms-latency',
    index: '02',
    tag: 'Edge AI & Systems',
    readTime: '6 min read',
    publishedOn: '2026-09-22',
    dateLabel: 'Sep 2026',
    title: 'Achieving 48.3 ms Offline Edge AI Latency on a ₹2,960 Smart Glasses Node',
    excerpt:
      'Why offloading YOLOv11n and MobileFaceNet inference from a Raspberry Pi Zero 2W over UDP sockets to an Android phone beat cloud APIs on cost, privacy, and reaction time.',
    coverImage: '/Projects/Drishti/1.webp',
    imageAlt: 'Drishti offline Edge AI smart glasses hardware prototype by Hamim Reja',
    linkedinUrl: LINKEDIN_POSTS_URL,
    takeaways: [
      'Split-compute architecture: Raspberry Pi Zero 2W camera node + Android Kotlin neural runtime',
      'Eliminating cloud round-trips for 100% offline privacy with local AES-256 face embeddings',
      'Priority-queued VoiceManager state machine preventing repetitive audio alert fatigue',
    ],
    sections: [
      {
        heading: 'Why Split Edge Compute Wins',
        body: 'Running neural inference directly on ultra-cheap wearable hardware bottlenecks CPU and battery, while streaming video to the cloud fails in zero-connectivity areas and leaks sensitive video. Streaming compressed frames over local UDP sockets to the wearer’s smartphone cut hardware BOM to ₹2,960.',
      },
      {
        heading: 'Hitting Sub-50 ms Safety Loops',
        body: 'Pairing NMS-free YOLOv11n obstacle detection with ultrasonic sensor fusion and MobileFaceNet facial recognition achieved 48.3 ms end-to-end latency—well below the 100 ms human reaction threshold—with priority-queued voice alerts.',
      },
    ],
  },
  {
    id: 'webrtc-telemedicine-architecture',
    slug: 'building-webrtc-doctor-consultation-platform',
    index: '03',
    tag: 'Real-Time Backend',
    readTime: '5 min read',
    publishedOn: '2026-08-18',
    dateLabel: 'Aug 2026',
    title: 'Architecting a Live WebRTC Telemedicine Platform with STUN/TURN & Razorpay',
    excerpt:
      'End-to-end system design from EER/DFD diagrams to WebSocket signaling, Coturn NAT traversal, custom slot pricing, and 500+ completed video consultations.',
    coverImage: '/HeroSection.webp',
    imageAlt: 'Hamim Reja — Full-Stack Software Engineer in Kolkata building WebRTC systems',
    linkedinUrl: LINKEDIN_POSTS_URL,
    takeaways: [
      'Configuring Coturn STUN/TURN servers so calls connect reliably across strict mobile NATs',
      'Designing idempotent Razorpay webhook verification for confirmed consultation slots',
      'Real-time WebSocket chat alongside low-latency audio/video and digital prescriptions',
    ],
    sections: [
      {
        heading: 'Reliable NAT Traversal with Coturn',
        body: 'Peer-to-peer WebRTC works cleanly on open Wi-Fi but drops silently behind symmetric carrier NATs. Deploying a dedicated Coturn STUN/TURN relay and WebSocket signaling pipeline kept live video consultation latency under 150 ms across mobile networks.',
      },
      {
        heading: 'Booking, Payments & Prescriptions',
        body: 'Starting from Entity-Relationship and Data Flow diagrams ensured doctor schedules, dynamic slot durations, Razorpay payment verification, and digital prescription generation stayed consistent under concurrent bookings.',
      },
    ],
  },
  {
    id: 'technical-seo-core-web-vitals',
    slug: 'technical-seo-core-web-vitals-software-engineer-portfolio',
    index: '04',
    tag: 'Performance & SEO',
    readTime: '4 min read',
    publishedOn: '2026-12-05',
    dateLabel: 'Dec 2026',
    title: 'Technical SEO & Core Web Vitals Playbook for Production React & Next.js Apps',
    excerpt:
      'Practical checklist from maintaining 5+ live web apps: semantic schema, image pipelines, route-level metadata, and why single-page apps need indexable case studies.',
    coverImage: '/Projects/DigitalNimantran/4.webp',
    imageAlt: 'Mobile-first Next.js performance and Technical SEO optimization by Hamim Reja',
    linkedinUrl: LINKEDIN_POSTS_URL,
    takeaways: [
      'Why unique slug routes (/projects/:slug, /blog/:slug) beat one-page scroll traps for Google indexing',
      'Descriptive WebP filenames, accurate alt text, and image sitemaps for Google Images visibility',
      'Non-render-blocking fonts, lazy chunks, and JSON-LD Person + SoftwareApplication structured data',
    ],
    sections: [
      {
        heading: 'Why Structure Beats Meta Keyword Stuffing',
        body: 'Modern search engines ignore meta keyword tags and evaluate visible headings, semantic HTML, internal links, and page speed. Splitting case studies and engineering articles into dedicated URLs gives each topic its own indexable entry point.',
      },
      {
        heading: 'Image SEO & Structured Data',
        body: 'Pairing descriptive image filenames and alt attributes with Person, WebSite, and CreativeWork JSON-LD helps search engines connect your name, location, and shipped software across both web and image results.',
      },
    ],
  },
];

export const CURATED_REPOS = [
  {
    name: 'Final-Year-Project',
    title: 'Drishti — Edge AI Smart Glasses',
    language: 'Kotlin / Python',
    description:
      'Split edge-computing assistive glasses combining Raspberry Pi Zero 2W, UDP frame streaming, YOLOv11n obstacle detection, and MobileFaceNet.',
    url: `${GITHUB_PROFILE_URL}/Final-Year-Project`,
    caseStudySlug: 'drishti-ai-glasses',
  },
  {
    name: 'Tuition_Frontend',
    title: 'Tuition & Coaching RBAC Portal',
    language: 'React / Tailwind',
    description:
      'Role-based educational management frontend supporting Superadmin, Admin, and Student workflows for attendance, fees, and records.',
    url: `${GITHUB_PROFILE_URL}/Tuition_Frontend`,
    caseStudySlug: 'prantik-educare',
  },
  {
    name: 'Attendify',
    title: 'Attendify Mobile Attendance App',
    language: 'Android / Mobile',
    description:
      'Mobile attendance tracking client with release builds and location-aware check-in workflows.',
    url: `${GITHUB_PROFILE_URL}/Attendify`,
    caseStudySlug: 'attendsync',
  },
  {
    name: 'UART',
    title: 'FPGA UART Communication Protocol',
    language: 'Verilog HDL',
    description:
      'Configurable baud-rate UART transmitter and receiver implemented in Verilog and verified in Xilinx Vivado simulations.',
    url: `${GITHUB_PROFILE_URL}/UART`,
    caseStudySlug: null,
  },
  {
    name: 'water-tank-monitoring',
    title: 'IoT Water Tank Monitoring System',
    language: 'Embedded / IoT',
    description:
      'Hardware-software sensor monitoring system for real-time water level telemetry and automated alerts.',
    url: `${GITHUB_PROFILE_URL}/water-tank-monitoring`,
    caseStudySlug: null,
  },
];

export function getPostBySlug(slug) {
  if (!slug) return null;
  return BLOG_POSTS.find((post) => post.slug === slug || post.id === slug) || null;
}
