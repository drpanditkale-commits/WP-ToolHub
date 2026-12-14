import { 
  Image, 
  FileText, 
  Type, 
  Code, 
  Calculator, 
  Settings, 
  Maximize, 
  Minimize, 
  FileImage, 
  FileUp, 
  FileDown,
  RefreshCw,
  Crop,
  RotateCw,
  Zap,
  Hash,
  Lock,
  Binary,
  Globe,
  Thermometer,
  Ruler,
  Weight,
  Layers,
  Palette,
  Search,
  LayoutGrid,
  List,
  ArrowRightLeft,
  FileCode,
  Type as Font,
  CaseSensitive,
  AlignLeft,
  Trash2,
  Copy,
  Download,
  Plus,
  Minus,
  Percent,
  Activity,
  CreditCard,
  Clock,
  Calendar,
  Shield,
  Key,
  Fingerprint,
  Terminal,
  Braces,
  FileJson,
  FileCheck
} from 'lucide-react';

export type ToolCategory = 'Image' | 'PDF' | 'Text' | 'Developer' | 'Unit' | 'Math' | 'Security';

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  icon: any;
  component: string;
}

export const TOOLS: Tool[] = [
  // IMAGE TOOLS (15)
  { id: 'img-enhance', name: 'AI Image Enhancer', description: 'Enhance image quality using AI', category: 'Image', icon: Zap, component: 'ImageEnhancer' },
  { id: 'img-resize', name: 'Resize Image', description: 'Change dimensions and resolution', category: 'Image', icon: Maximize, component: 'ImageResize' },
  { id: 'img-convert', name: 'Image Converter', description: 'Convert between JPG, PNG, WebP', category: 'Image', icon: RefreshCw, component: 'ImageConvert' },
  { id: 'img-compress', name: 'Compress Image', description: 'Reduce file size without losing quality', category: 'Image', icon: Minimize, component: 'ImageCompress' },
  { id: 'img-crop', name: 'Crop Image', description: 'Cut out specific parts of an image', category: 'Image', icon: Crop, component: 'ImageCrop' },
  { id: 'img-rotate', name: 'Rotate Image', description: 'Rotate or flip your images', category: 'Image', icon: RotateCw, component: 'ImageRotate' },
  { id: 'img-grayscale', name: 'Grayscale', description: 'Convert image to black and white', category: 'Image', icon: Palette, component: 'ImageFilter' },
  { id: 'img-invert', name: 'Invert Colors', description: 'Reverse the colors of an image', category: 'Image', icon: Layers, component: 'ImageFilter' },
  { id: 'img-to-pdf', name: 'Image to PDF', description: 'Convert images into a PDF document', category: 'Image', icon: FileUp, component: 'ImageToPdf' },
  { id: 'img-resolution', name: 'Resolution Changer', description: 'Change DPI/PPI of images', category: 'Image', icon: Settings, component: 'ImageResolution' },
  { id: 'img-brightness', name: 'Brightness/Contrast', description: 'Adjust image lighting', category: 'Image', icon: Palette, component: 'ImageFilter' },
  { id: 'img-blur', name: 'Blur Image', description: 'Apply blur effect to images', category: 'Image', icon: Layers, component: 'ImageFilter' },
  { id: 'img-sepia', name: 'Sepia Filter', description: 'Apply vintage sepia effect', category: 'Image', icon: Palette, component: 'ImageFilter' },
  { id: 'img-flip', name: 'Flip Image', description: 'Mirror image horizontally or vertically', category: 'Image', icon: ArrowRightLeft, component: 'ImageRotate' },
  { id: 'img-watermark', name: 'Add Watermark', description: 'Add text or logo to images', category: 'Image', icon: FileImage, component: 'ImageWatermark' },

  // PDF TOOLS (7)
  { id: 'pdf-to-img', name: 'PDF to Image', description: 'Extract pages as images', category: 'PDF', icon: FileDown, component: 'PdfToImage' },
  { id: 'pdf-merge', name: 'Merge PDF', description: 'Combine multiple PDFs into one', category: 'PDF', icon: Plus, component: 'PdfMerge' },
  { id: 'pdf-split', name: 'Split PDF', description: 'Extract pages from a PDF', category: 'PDF', icon: Minus, component: 'PdfSplit' },
  { id: 'pdf-compress', name: 'Compress PDF', description: 'Reduce PDF file size', category: 'PDF', icon: Minimize, component: 'PdfCompress' },
  { id: 'pdf-protect', name: 'Protect PDF', description: 'Add password to PDF', category: 'PDF', icon: Lock, component: 'PdfProtect' },
  { id: 'pdf-unlock', name: 'Unlock PDF', description: 'Remove password from PDF', category: 'PDF', icon: Key, component: 'PdfUnlock' },
  { id: 'pdf-rotate', name: 'Rotate PDF', description: 'Rotate PDF pages', category: 'PDF', icon: RotateCw, component: 'PdfRotate' },

  // TEXT TOOLS (10)
  { id: 'txt-case', name: 'Case Converter', description: 'UPPER, lower, Sentence case', category: 'Text', icon: CaseSensitive, component: 'TextCase' },
  { id: 'txt-count', name: 'Word Counter', description: 'Count words, chars, lines', category: 'Text', icon: AlignLeft, component: 'TextCount' },
  { id: 'txt-lorem', name: 'Lorem Ipsum', description: 'Generate placeholder text', category: 'Text', icon: Font, component: 'TextLorem' },
  { id: 'txt-clean', name: 'Clean Text', description: 'Remove extra spaces/lines', category: 'Text', icon: Trash2, component: 'TextClean' },
  { id: 'txt-base64', name: 'Base64 Encode/Decode', description: 'Convert text to/from Base64', category: 'Text', icon: Binary, component: 'TextBase64' },
  { id: 'txt-url', name: 'URL Encode/Decode', description: 'Convert text to/from URL format', category: 'Text', icon: Globe, component: 'TextUrl' },
  { id: 'txt-markdown', name: 'Markdown Preview', description: 'Live Markdown to HTML preview', category: 'Text', icon: FileCode, component: 'TextMarkdown' },
  { id: 'txt-reverse', name: 'Reverse Text', description: 'Flip text backwards', category: 'Text', icon: ArrowRightLeft, component: 'TextReverse' },
  { id: 'txt-replace', name: 'Find & Replace', description: 'Search and replace text', category: 'Text', icon: Search, component: 'TextReplace' },
  { id: 'txt-diff', name: 'Text Diff', description: 'Compare two text blocks', category: 'Text', icon: List, component: 'TextDiff' },

  // DEVELOPER TOOLS (8)
  { id: 'dev-json', name: 'JSON Formatter', description: 'Prettify or minify JSON', category: 'Developer', icon: FileJson, component: 'DevJson' },
  { id: 'dev-html', name: 'HTML Minifier', description: 'Compress HTML code', category: 'Developer', icon: Code, component: 'DevMinify' },
  { id: 'dev-css', name: 'CSS Minifier', description: 'Compress CSS code', category: 'Developer', icon: Braces, component: 'DevMinify' },
  { id: 'dev-js', name: 'JS Minifier', description: 'Compress JavaScript code', category: 'Developer', icon: Terminal, component: 'DevMinify' },
  { id: 'dev-uuid', name: 'UUID Generator', description: 'Generate random UUIDs', category: 'Developer', icon: Hash, component: 'DevUuid' },
  { id: 'dev-password', name: 'Password Generator', description: 'Secure random passwords', category: 'Developer', icon: Shield, component: 'DevPassword' },
  { id: 'dev-validator', name: 'JSON Validator', description: 'Check if JSON is valid', category: 'Developer', icon: FileCheck, component: 'DevJson' },
  { id: 'dev-sql', name: 'SQL Formatter', description: 'Format SQL queries', category: 'Developer', icon: Terminal, component: 'DevSql' },

  // UNIT CONVERTERS (5)
  { id: 'unit-length', name: 'Length Converter', description: 'm, km, miles, inches', category: 'Unit', icon: Ruler, component: 'UnitConverter' },
  { id: 'unit-weight', name: 'Weight Converter', description: 'kg, lbs, oz, grams', category: 'Unit', icon: Weight, component: 'UnitConverter' },
  { id: 'unit-temp', name: 'Temp Converter', description: 'C, F, Kelvin', category: 'Unit', icon: Thermometer, component: 'UnitConverter' },
  { id: 'unit-area', name: 'Area Converter', description: 'sq m, sq ft, acres', category: 'Unit', icon: LayoutGrid, component: 'UnitConverter' },
  { id: 'unit-volume', name: 'Volume Converter', description: 'Liters, gallons, cups', category: 'Unit', icon: Layers, component: 'UnitConverter' },

  // MATH & FINANCE (5)
  { id: 'math-bmi', name: 'BMI Calculator', description: 'Body Mass Index calculator', category: 'Math', icon: Activity, component: 'MathBmi' },
  { id: 'math-percent', name: 'Percentage Calc', description: 'Calculate percentages', category: 'Math', icon: Percent, component: 'MathPercent' },
  { id: 'math-loan', name: 'Loan Calculator', description: 'EMI and interest calculator', category: 'Math', icon: CreditCard, component: 'MathLoan' },
  { id: 'math-age', name: 'Age Calculator', description: 'Calculate age from DOB', category: 'Math', icon: Calendar, component: 'MathAge' },
  { id: 'math-time', name: 'Time Converter', description: 'Hours, mins, secs, days', category: 'Math', icon: Clock, component: 'UnitConverter' },
];
