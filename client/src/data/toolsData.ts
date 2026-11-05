import { ToolMetadata, CategoryInfo } from '../types';

export const CATEGORIES: CategoryInfo[] = [
  {
    name: 'Documents',
    slug: 'documents',
    description: 'Merge, split, compress, and organize your PDF files with high privacy and precision.',
    iconName: 'FileText',
  },
  {
    name: 'Images',
    slug: 'images',
    description: 'Compress, optimize, and convert images into modern formats directly in your browser.',
    iconName: 'Image',
  },
  {
    name: 'Productivity',
    slug: 'productivity',
    description: 'Streamline daily operational tasks with high-utility generation and transformation tools.',
    iconName: 'Zap',
  },
  {
    name: 'Business',
    slug: 'business',
    description: 'Professional invoice generation and essential commercial documentation tools.',
    iconName: 'Briefcase',
  },
  {
    name: 'Finance',
    slug: 'finance',
    description: 'Financial computation tools including GST calculations, EMI forecasting, and percentage analysis.',
    iconName: 'DollarSign',
  },
  {
    name: 'Text Utilities',
    slug: 'text-utilities',
    description: 'Clean, count, reformat, and inspect raw text data with zero latency.',
    iconName: 'AlignLeft',
  },
];

export const TOOLS: ToolMetadata[] = [
  {
    id: 'pdf-toolkit',
    name: 'PDF Toolkit',
    slug: 'pdf-toolkit',
    description: 'Merge, split, extract, rotate, and reorder PDF pages with zero server upload.',
    longDescription: 'Comprehensive PDF manipulation suite that operates directly in your browser. Rearrange pages, combine multiple documents, rotate skewed orientations, and extract specific page ranges with real-time visual previews.',
    category: 'Documents',
    iconName: 'Layers',
    isPopular: true,
    status: 'available',
    badge: 'Popular',
    features: [
      'Merge multiple PDF documents into one cohesive file',
      'Split PDF pages by individual numbers or page ranges',
      'Extract selected pages cleanly',
      'Rotate orientation 90°, 180°, or 270°',
      'Visual drag-and-drop page reordering',
      'Instant client-side generation without waiting for uploads'
    ],
    privacyNote: '100% Client-side processing. Your PDF documents never leave your browser.'
  },
  {
    id: 'pdf-compressor',
    name: 'PDF Compressor',
    slug: 'pdf-compressor',
    description: 'Reduce PDF file sizes with balanced compression algorithms for easy sharing.',
    longDescription: 'Efficient client-side PDF compression utility. Inspect original vs compressed file sizes, select compression intensity, and generate lightweight PDF documents optimized for email and portal uploads.',
    category: 'Documents',
    iconName: 'Minimize2',
    isPopular: true,
    status: 'available',
    badge: 'Popular',
    features: [
      'Granular compression modes: Standard, High, and Extreme',
      'Direct file size comparison before and after compression',
      'Preserves document text clarity and essential metadata',
      'No cloud upload required for private documents',
      'Fast client-side stream processing'
    ],
    privacyNote: 'Documents are processed locally in your browser memory.'
  },
  {
    id: 'image-optimizer',
    name: 'Image Optimizer',
    slug: 'image-optimizer',
    description: 'Compress and resize JPG, PNG, and WebP images while maintaining crisp visual quality.',
    longDescription: 'High-performance image compression and resizing engine. Compare visual fidelity with side-by-side previews, adjust quality sliders in real time, and downscale dimensions to slash bandwidth.',
    category: 'Images',
    iconName: 'Sliders',
    isPopular: true,
    status: 'available',
    badge: 'Popular',
    features: [
      'Interactive quality slider with instant live preview',
      'Custom width & height downscaling with aspect ratio lock',
      'Real-time byte savings and reduction percentage display',
      'Batch-ready local processing architecture',
      'Instant zero-latency export'
    ],
    privacyNote: 'Image data is decoded and compressed using HTML5 Canvas locally on your device.'
  },
  {
    id: 'image-converter',
    name: 'Image Converter',
    slug: 'image-converter',
    description: 'Seamlessly convert images between modern formats including WebP, PNG, and JPG.',
    longDescription: 'Reliable image format converter built for creators and web developers. Convert high-resolution photos into modern lightweight formats like WebP or extract lossless PNGs with alpha transparency.',
    category: 'Images',
    iconName: 'RefreshCw',
    isPopular: false,
    status: 'available',
    features: [
      'Convert between JPG, PNG, and WebP',
      'Lossless transparency preservation when exporting to PNG & WebP',
      'Instant client-side canvas rendering',
      'Visual preview before download',
      'Batch conversion architecture support'
    ],
    privacyNote: 'Files are processed strictly inside your browser sandbox.'
  },
  {
    id: 'qr-generator',
    name: 'QR Code Generator',
    slug: 'qr-generator',
    description: 'Create high-precision monochrome QR codes for URLs, Wi-Fi networks, and contacts.',
    longDescription: 'Clean, customizable QR code generator designed with luxury monochrome aesthetics. Supports URLs, raw text, Wi-Fi network configurations, vCards, emails, and direct phone dialers with SVG and PNG export.',
    category: 'Productivity',
    iconName: 'QrCode',
    isPopular: true,
    status: 'available',
    badge: 'Popular',
    features: [
      'Multi-payload support: URL, Text, Wi-Fi, vCard, Email, Phone',
      'High-resolution vector SVG and raster PNG downloads',
      'Adjustable error correction levels (L, M, Q, H)',
      'Custom foreground and background color controls',
      'Real-time scanning test preview'
    ],
    privacyNote: 'All QR matrices are computed entirely in client JavaScript.'
  },
  {
    id: 'qr-scanner',
    name: 'QR Code Scanner',
    slug: 'qr-scanner',
    description: 'Fast online camera and image QR reader with smart Wi-Fi, URL, and contact action triggers.',
    longDescription: 'High-speed client-side QR decoder supporting live camera viewfinders, screenshot uploads, and clipboard paste. Automatically detects URLs, Wi-Fi credentials, and contact cards without server uploads.',
    category: 'Productivity',
    iconName: 'Scan',
    isPopular: true,
    status: 'available',
    badge: 'New',
    features: [
      'Live camera scanner with multi-camera switcher & reticle',
      'Image file drag-and-drop & clipboard paste (Ctrl+V)',
      'Smart payload parsing: Wi-Fi, URLs, vCards, emails, phone numbers',
      'Local scan history with one-click copy',
      '100% Client-side privacy: Video and images never leave your device'
    ],
    privacyNote: 'Camera stream and image frames are analyzed locally in browser memory.'
  },
  {
    id: 'waizcipher',
    name: 'WaizCipher',
    slug: 'waizcipher',
    description: 'Proprietary secret message encryption and invisible ghost text steganography engine.',
    longDescription: 'Proprietary cryptographic cipher created by WaizMarco for EmityGate. Encrypt secrets into futuristic monochrome WaizGlyph runes with cyber audio playback or hide confidential text invisibly inside normal innocent sentences using zero-width steganography.',
    category: 'Productivity',
    iconName: 'Lock',
    isPopular: true,
    status: 'available',
    badge: 'Proprietary',
    features: [
      'Ghost Text: Hides secrets invisibly inside normal innocent messages (Zero-Width Steganography)',
      'WaizGlyph Runes: Transforms text into futuristic monochrome sci-fi glyphs',
      'Cyber Synth Audio: Generates high-tech synthetic audio pulses of cipher messages',
      'AES-256-GCM Military Grade: Hardware-accelerated Web Crypto API with custom passkey support',
      'Secret QR Code generation and one-click decode engine'
    ],
    privacyNote: '100% Client-side cryptography. Keys and plaintexts never touch any network.'
  },
  {
    id: 'invoice-generator',
    name: 'Invoice Generator',
    slug: 'invoice-generator',
    description: 'Generate professional, itemized commercial invoices with automatic totals and PDF export.',
    longDescription: 'Comprehensive invoicing engine designed for freelancers, consultants, and small enterprises. Customize sender details, client information, itemized line entries, discounts, and tax breakdowns with clean monochrome PDF exports.',
    category: 'Business',
    iconName: 'FileCheck',
    isPopular: true,
    status: 'available',
    badge: 'Popular',
    features: [
      'Complete invoice meta: Invoice #, Issue Date, Due Date, Payment Terms',
      'Itemized rows with quantity, rate, discount, and tax rate',
      'Automatic subtotal, tax calculation, and net payable computation',
      'Multi-currency support starting with INR (₹) and extensible to USD ($), EUR (€), GBP (£)',
      'Clean, print-ready PDF export and print stylesheet'
    ],
    privacyNote: 'Financial and client data is saved only in your local browser session.'
  },
  {
    id: 'gst-calculator',
    name: 'GST Calculator',
    slug: 'gst-calculator',
    description: 'Calculate GST-inclusive and exclusive amounts with precise CGST, SGST, and IGST breakdowns.',
    longDescription: 'Accurate tax computation utility tailored for Indian commercial standards. Quickly switch between Inclusive and Exclusive GST models, compute standard tax slabs (0.25%, 3%, 5%, 12%, 18%, 28%), and verify intrastate vs interstate tax splits.',
    category: 'Finance',
    iconName: 'Percent',
    isPopular: true,
    status: 'available',
    features: [
      'GST Inclusive and GST Exclusive calculation modes',
      'All official GST slab rates: 5%, 12%, 18%, 28%, and custom rates',
      'Intra-state (CGST + SGST split) and Inter-state (IGST) breakdowns',
      'Detailed taxable amount vs tax component visual summary',
      'One-click result copying and formatted currency displays'
    ],
    privacyNote: 'Computed entirely on-device with zero network latency.'
  },
  {
    id: 'emi-calculator',
    name: 'EMI Calculator',
    slug: 'emi-calculator',
    description: 'Forecast monthly loan payments, total interest payable, and detailed amortization schedules.',
    longDescription: 'Interactive loan amortization calculator for personal, home, and vehicle financing. Understand total cost of borrowing, analyze principal vs interest balance over time, and inspect year-by-year amortization schedules.',
    category: 'Finance',
    iconName: 'CreditCard',
    isPopular: false,
    status: 'available',
    features: [
      'Interactive sliders for Loan Principal, Interest Rate, and Tenure',
      'Instant Monthly EMI, Total Interest, and Total Amount computation',
      'Principal vs Interest visual distribution ratio',
      'Comprehensive monthly and annual amortization breakdown table',
      'Export or copy complete schedule'
    ],
    privacyNote: '100% Client-side mathematical calculation.'
  },
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    slug: 'percentage-calculator',
    description: 'Solve percentage calculations, percent changes, discount amounts, and fractional variations.',
    longDescription: 'All-in-one percentage mathematics workstation. Calculate percentages of values, compute percent increases or decreases, find difference between two numbers, and calculate commercial retail discounts with original and final price breakdowns.',
    category: 'Finance',
    iconName: 'Calculator',
    isPopular: false,
    status: 'available',
    features: [
      'Calculate X% of Y instantly',
      'Percentage increase and decrease calculation',
      'Percentage difference between two quantities',
      'Commercial discount calculator with tax adjustments',
      'Step-by-step mathematical explanations'
    ],
    privacyNote: 'Computed on-device in real-time.'
  },
  {
    id: 'text-toolkit',
    name: 'Text Toolkit',
    slug: 'text-toolkit',
    description: 'Word counter, case transformations, duplicate line cleaner, and whitespace normalizer.',
    longDescription: 'Essential utility suite for writers, developers, and data editors. Analyze character counts, reading times, word statistics, convert casing (UPPERCASE, lowercase, Title Case, camelCase), strip redundant spaces, and deduplicate lines in real time.',
    category: 'Text Utilities',
    iconName: 'Type',
    isPopular: true,
    status: 'available',
    badge: 'Popular',
    features: [
      'Live metric analysis: Words, Characters, Sentences, Paragraphs, Reading Time',
      'Transformations: UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case',
      'Data cleaning: Remove extra spaces, strip blank lines, remove duplicate lines',
      'Find & replace and line numbering support',
      'One-click copy cleaned output to clipboard'
    ],
    privacyNote: 'All text analysis and manipulations happen purely within client memory.'
  }
];

