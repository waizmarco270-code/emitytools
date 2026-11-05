import { FAQItem } from '../types';

export const FAQ_DATA: FAQItem[] = [
  // Platform
  {
    id: 'faq-1',
    category: 'Platform',
    question: 'What is EmityTools?',
    answer: 'EmityTools is a curated suite of practical online tools engineered to simplify digital tasks for students, creators, professionals, and businesses. It is an independent product developed under the EmityGate brand by WaizMarco.',
  },
  {
    id: 'faq-2',
    category: 'Platform',
    question: 'Is EmityTools free to use?',
    answer: 'Yes, all 10 core launch tools are completely free to use without requiring an account or mandatory payment. We plan to introduce optional Pro tier features in future phases for high-volume automated workflows.',
  },
  {
    id: 'faq-3',
    category: 'Platform',
    question: 'Do I need to install any software to use EmityTools?',
    answer: 'No installation is needed. EmityTools is a web-first SaaS that runs entirely inside any modern web browser across desktop, tablet, and mobile devices.',
  },

  // Tools
  {
    id: 'faq-4',
    category: 'Tools',
    question: 'Which tools are available in the initial launch?',
    answer: 'The launch suite includes 10 standalone tools: PDF Toolkit, PDF Compressor, Image Optimizer, Image Converter, QR Generator, Invoice Generator, GST Calculator, EMI Calculator, Percentage Calculator, and Text Toolkit.',
  },
  {
    id: 'faq-5',
    category: 'Tools',
    question: 'Can I suggest a new tool or feature?',
    answer: 'Absolutely. We actively listen to our user community. You can submit suggestions, tool requests, or workflow ideas via our Contact page or through official EmityGate channels.',
  },

  // Privacy
  {
    id: 'faq-6',
    category: 'Privacy',
    question: 'Does EmityTools store or track my files?',
    answer: 'No. EmityTools employs a privacy-first architecture. Your documents, photos, text, and financial numbers are processed directly within your browser’s local sandbox. We do not upload, inspect, or retain your files on remote servers.',
  },
  {
    id: 'faq-7',
    category: 'Privacy',
    question: 'Are my financial calculations and invoices saved on your database?',
    answer: 'No. Invoice records and calculator inputs remain within your active browser session or local storage. You maintain 100% ownership and privacy over your data.',
  },

  // File Processing
  {
    id: 'faq-8',
    category: 'File Processing',
    question: 'How does client-side file processing work?',
    answer: 'Modern web technologies (such as WebAssembly, HTML5 Canvas, and streaming APIs) allow your device to manipulate PDFs, compress images, and render QR codes locally. This eliminates upload wait times, server bandwidth bottlenecks, and privacy risks.',
  },
  {
    id: 'faq-9',
    category: 'File Processing',
    question: 'What are the file size limits?',
    answer: 'Because processing happens on your device, performance depends primarily on your device memory. For smooth performance, we recommend working with PDF and image files under 100MB.',
  },

  // Accounts
  {
    id: 'faq-10',
    category: 'Accounts',
    question: 'Do I need an account to use the tools?',
    answer: 'No. You can use all free tools immediately without signing up. Account creation is optional and will be available for users who wish to sync favorite tools, customize persistent invoice templates, and track usage history.',
  },

  // Subscriptions & Payments
  {
    id: 'faq-11',
    category: 'Subscriptions',
    question: 'What will the Pro subscription offer?',
    answer: 'Future Pro subscriptions will include batch automation, cloud synchronization, custom branding on invoices, advanced compression presets, and higher API throughput. Pro is currently marked Coming Soon.',
  },
  {
    id: 'faq-12',
    category: 'Payments',
    question: 'How will payments be handled when Pro launches?',
    answer: 'We will support secure payment processing powered by Razorpay, accommodating domestic and international payment methods including cards, UPI, and net banking with end-to-end webhook verification.',
  },

  // Support
  {
    id: 'faq-13',
    category: 'Support',
    question: 'How do I report a bug or request technical support?',
    answer: 'You can report bugs, interface quirks, or unexpected errors directly through our Contact Us page. Our team reviews all technical reports promptly.',
  },
];

