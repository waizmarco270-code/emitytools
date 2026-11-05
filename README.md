# EmityTools

> **Powerful tools. Simpler workflows.**
> An **EmityGate** product. Founded and created by **WaizMarco**.

EmityTools is a luxury monochrome online productivity and digital utilities SaaS platform. Engineered for speed, privacy, and minimalist precision, EmityTools executes file operations and computations primarily in the user's browser sandbox without unnecessary remote uploads.

---

## Brand Attribution

- **Primary Product Brand**: EmityTools
- **Parent Brand**: EmityGate
- **Founder & Creator**: WaizMarco
- **Brand Attribution**: "An EmityGate product."
- **Founder Credit**: "Founded and created by WaizMarco."

---

## 10 Core Launch Tools

1. **PDF Toolkit** (`/tools/pdf-toolkit`): Merge, split, extract, rotate, and reorder pages with visual drag-and-drop.
2. **PDF Compressor** (`/tools/pdf-compressor`): Multi-tier client-side PDF compression with original vs compressed size comparison.
3. **Image Optimizer** (`/tools/image-optimizer`): Quality slider, dimension resizing, byte reduction metrics.
4. **Image Converter** (`/tools/image-converter`): Lossless and compressed conversions between JPG, PNG, and WebP.
5. **QR Code Generator** (`/tools/qr-generator`): Generate custom monochrome QR codes for URLs, Wi-Fi, contacts, phone, and text with SVG/PNG download.
6. **Invoice Generator** (`/tools/invoice-generator`): Professional commercial invoice creation with tax slabs, discounts, automatic totals, INR/multi-currency support, and PDF export.
7. **GST Calculator** (`/tools/gst-calculator`): Inclusive/exclusive GST calculations with CGST, SGST, and IGST breakdowns.
8. **EMI Calculator** (`/tools/emi-calculator`): Monthly installment projections, total interest calculation, and interactive amortization schedule.
9. **Percentage Calculator** (`/tools/percentage-calculator`): Percentage of value, percentage increase/decrease, percentage difference, and discount computation.
10. **Text Toolkit** (`/tools/text-toolkit`): Live word/character counts, casing transformations, duplicate line cleaner, whitespace normalizer.

---

## Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, React Router v6, Lucide React, React Helmet Async
- **Backend Architecture**: Node.js, Express.js, Helmet, Express Rate Limit, CORS, Mongoose/MongoDB foundation
- **Visual Design**: Minimal Luxury monochrome palette (`#080808`, `#111111`, `#171717`, `#202020`, pure white typography, subtle glassmorphism)
- **Responsive Architecture**: Universal responsiveness from small 320px smartphones to ultrawide desktop monitors with a fixed mobile bottom navigation bar (`Home`, `Explore`, `Favorites`, `Dashboard`, `Profile`).

---

## Directory Architecture

```
emitytools/
├── client/                      # Frontend Vite + React + TypeScript + Tailwind
│   ├── public/
│   │   ├── favicon.svg          # Luxury monochrome SVG favicon
│   │   ├── robots.txt           # SEO robots directives
│   │   ├── sitemap.xml          # Comprehensive XML sitemap
│   │   └── llms.txt             # AI discoverability specification
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          # Button, Input, Card, Badge, Modal, Toast, ToolCard, EmptyState, LoadingSpinner
│   │   │   ├── layout/          # Navbar, MobileBottomNav, Footer, AppLayout, SearchModal
│   │   │   └── seo/             # SEOHead, Breadcrumbs
│   │   ├── data/                # toolsData.ts, faqData.ts
│   │   ├── pages/               # HomePage, ExplorePage, AboutPage, FounderPage, ContactPage, PricingPage, FAQPage
│   │   │   ├── legal/           # PrivacyPage, TermsPage, CookiesPage, DisclaimerPage, AccessibilityPage
│   │   │   ├── auth/            # LoginPage, SignupPage
│   │   │   └── dashboard/       # DashboardPage, ProfilePage
│   │   ├── styles/              # index.css (custom scrollbar, glassmorphism, safe-area insets)
│   │   ├── types/               # TypeScript domain interfaces
│   │   └── utils/               # cn.ts helper
│   ├── index.html
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/                      # Backend Node.js + Express API
│   ├── src/
│   │   └── index.ts             # Express server with security headers, CORS, rate-limiting, /api/contact, /api/health
│   ├── package.json
│   └── tsconfig.json
├── .env.example
├── package.json
└── README.md
```

---

## Development Setup

### 1. Prerequisites
- Node.js v18+ (tested on Node v26)
- npm v9+

### 2. Install Dependencies
```bash
# Client
cd client
npm install

# Server
cd ../server
npm install
```

### 3. Run Development Servers
```bash
# From root directory:
npm run dev

# Or directly from client directory:
cd client
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for Production
```bash
cd client
npm run build
```

---

## Roadmap

- **Phase 1 (Completed)**: Foundation, luxury monochrome design system, responsive layouts, mobile bottom navigation, landing page, explore tools directory, company pages (About, Founder, FAQ, Contact, Pricing, Legal), and SEO architecture.
- **Phase 2**: Core document and media tools (PDF Toolkit, PDF Compressor, Image Optimizer, Image Converter, QR Generator).
- **Phase 3**: Commercial and productivity utilities (Invoice Generator, GST Calculator, EMI Calculator, Percentage Calculator, Text Toolkit).
- **Phase 4**: Platform infrastructure (Clerk auth integration, MongoDB persistence, Admin dashboard, Razorpay subscription webhooks).
- **Phase 5 & 6**: Security audit, accessibility verification, production deployment.

