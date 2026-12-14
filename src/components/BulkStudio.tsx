import React, { useState, useRef } from 'react';
import { 
  Layers, 
  Upload, 
  Trash2, 
  RefreshCw, 
  Sliders, 
  Download, 
  CheckCircle2, 
  Sparkles, 
  Cloud, 
  FileText, 
  FileImage, 
  Maximize, 
  Minimize, 
  Palette, 
  FileArchive, 
  Type, 
  Code,
  Shield, 
  X, 
  Check,
  FolderOpen,
  ArrowRight
} from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import imageCompression from 'browser-image-compression';
import { PDFDocument } from 'pdf-lib';
import { jsPDF } from 'jspdf';
import { FileUpload } from './FileUpload';
import { CloudSaveModal } from './cloud/CloudSaveModal';
import { useAuth } from '../context/AuthContext';

export type BulkToolType = 
  | 'resize' 
  | 'convert' 
  | 'compress' 
  | 'filter' 
  | 'watermark' 
  | 'img-to-pdf' 
  | 'pdf-merge' 
  | 'text-case' 
  | 'minify';

interface BatchFileItem {
  id: string;
  file: File;
  previewUrl?: string;
  originalSize: number;
  processedSize?: number;
  status: 'pending' | 'processing' | 'done' | 'error';
  processedBlob?: Blob;
  processedName?: string;
  errorMessage?: string;
}

export const BulkStudio: React.FC<{ initialTool?: BulkToolType }> = ({ initialTool = 'resize' }) => {
  const { user, logActivity } = useAuth();
  const [currentTool, setCurrentTool] = useState<BulkToolType>(initialTool);
  const [items, setItems] = useState<BatchFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [currentProcessingName, setCurrentProcessingName] = useState('');
  const [isCloudSaveOpen, setIsCloudSaveOpen] = useState(false);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);

  // Tool Specific Settings
  // 1. Resize
  const [resizeMode, setResizeMode] = useState<'exact' | 'scale'>('scale');
  const [scalePercent, setScalePercent] = useState(50);
  const [exactWidth, setExactWidth] = useState(1280);
  const [exactHeight, setExactHeight] = useState(720);
  const [maintainAspect, setMaintainAspect] = useState(true);

  // 2. Convert
  const [targetFormat, setTargetFormat] = useState<'webp' | 'jpeg' | 'png'>('webp');
  const [convertQuality, setConvertQuality] = useState(90);

  // 3. Compress
  const [compressMaxSizeMB, setCompressMaxSizeMB] = useState(1);
  const [compressMaxResolution, setCompressMaxResolution] = useState(1920);

  // 4. Filter
  const [activeFilter, setActiveFilter] = useState<'grayscale' | 'sepia' | 'invert' | 'blur' | 'contrast'>('grayscale');

  // 5. Watermark
  const [watermarkText, setWatermarkText] = useState('WP ToolHub');
  const [watermarkColor, setWatermarkColor] = useState('#ffffff');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.6);
  const [watermarkSize, setWatermarkSize] = useState(30);

  // 6. Text Case
  const [textTargetCase, setTextTargetCase] = useState<'upper' | 'lower' | 'title' | 'camel'>('upper');

  // Hidden Canvas for Image Processing
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // File acceptance mapping
  const getAcceptedFileTypes = () => {
    if (['resize', 'convert', 'compress', 'filter', 'watermark', 'img-to-pdf'].includes(currentTool)) {
      return { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.svg'] };
    }
    if (currentTool === 'pdf-merge') {
      return { 'application/pdf': ['.pdf'] };
    }
    if (['text-case', 'minify'].includes(currentTool)) {
      return { 'text/*': ['.txt', '.md', '.json', '.html', '.css', '.js'] };
    }
    return undefined;
  };

  const handleFilesAdded = (files: File[]) => {
    const newItems: BatchFileItem[] = files.map(file => {
      let previewUrl = undefined;
      if (file.type.startsWith('image/')) {
        previewUrl = URL.createObjectURL(file);
      }
      return {
        id: Math.random().toString(36).substring(2, 9),
        file,
        previewUrl,
        originalSize: file.size,
        status: 'pending'
      };
    });

    setItems(prev => [...prev, ...newItems]);
    setZipBlob(null);
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    setZipBlob(null);
  };

  const clearQueue = () => {
    setItems([]);
    setZipBlob(null);
  };

  // ==================== BATCH PROCESSING RUNNER ====================
  const runBatchProcessing = async () => {
    if (items.length === 0) return;
    setIsProcessing(true);
    setProgressPercent(0);

    const updated = [...items];
    const zip = new JSZip();

    try {
      if (currentTool === 'img-to-pdf') {
        // Special case: combine all images into one multi-page PDF
        setCurrentProcessingName('Assembling multi-page PDF document...');
        const pdf = new jsPDF();
        for (let i = 0; i < updated.length; i++) {
          updated[i].status = 'processing';
          setItems([...updated]);
          setCurrentProcessingName(updated[i].file.name);
          setProgressPercent(Math.round(((i + 1) / updated.length) * 100));

          await new Promise<void>((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
              const imgData = e.target?.result as string;
              if (i > 0) pdf.addPage();
              const pageWidth = pdf.internal.pageSize.getWidth();
              const pageHeight = pdf.internal.pageSize.getHeight();
              pdf.addImage(imgData, 'JPEG', 10, 10, pageWidth - 20, pageHeight - 20);
              updated[i].status = 'done';
              resolve();
            };
            reader.readAsDataURL(updated[i].file);
          });
        }
        const pdfBlob = pdf.output('blob');
        const pdfFileName = 'batch-converted-document.pdf';
        zip.file(pdfFileName, pdfBlob);

        // Mark items
        updated.forEach(item => {
          item.status = 'done';
          item.processedName = pdfFileName;
        });

      } else if (currentTool === 'pdf-merge') {
        // Merge multiple PDFs into one
        setCurrentProcessingName('Merging PDF pages...');
        const mergedPdf = await PDFDocument.create();
        for (let i = 0; i < updated.length; i++) {
          updated[i].status = 'processing';
          setItems([...updated]);
          setCurrentProcessingName(updated[i].file.name);
          setProgressPercent(Math.round(((i + 1) / updated.length) * 100));

          const bytes = await updated[i].file.arrayBuffer();
          const loadedDoc = await PDFDocument.load(bytes);
          const copiedPages = await mergedPdf.copyPages(loadedDoc, loadedDoc.getPageIndices());
          copiedPages.forEach(p => mergedPdf.addPage(p));
          updated[i].status = 'done';
        }
        const mergedBytes = await mergedPdf.save();
        const mergedBlob = new Blob([mergedBytes], { type: 'application/pdf' });
        zip.file('merged-complete-document.pdf', mergedBlob);

      } else {
        // Individual file processing in batch
        for (let i = 0; i < updated.length; i++) {
          const item = updated[i];
          item.status = 'processing';
          setItems([...updated]);
          setCurrentProcessingName(item.file.name);
          setProgressPercent(Math.round(((i + 1) / updated.length) * 100));

          try {
            if (['resize', 'convert', 'filter', 'watermark'].includes(currentTool)) {
              // Canvas-based image transforms
              const processed = await processImageViaCanvas(item.file);
              item.processedBlob = processed.blob;
              item.processedName = processed.name;
              item.processedSize = processed.blob.size;
              item.status = 'done';
              zip.file(processed.name, processed.blob);

            } else if (currentTool === 'compress') {
              // browser-image-compression
              const compressedFile = await imageCompression(item.file, {
                maxSizeMB: compressMaxSizeMB,
                maxWidthOrHeight: compressMaxResolution,
                useWebWorker: true
              });
              item.processedBlob = compressedFile;
              item.processedName = `compressed-${item.file.name}`;
              item.processedSize = compressedFile.size;
              item.status = 'done';
              zip.file(`compressed-${item.file.name}`, compressedFile);

            } else if (currentTool === 'text-case') {
              // Text transforms
              const text = await item.file.text();
              let result = text;
              if (textTargetCase === 'upper') result = text.toUpperCase();
              else if (textTargetCase === 'lower') result = text.toLowerCase();
              else if (textTargetCase === 'title') {
                result = text.replace(/\b\w/g, l => l.toUpperCase());
              } else if (textTargetCase === 'camel') {
                result = text.replace(/(?:^\w|[A-Z]|\b\w|\s+)/g, (match, index) =>
                  index === 0 ? match.toLowerCase() : match.toUpperCase()
                ).replace(/\s+/g, '');
              }
              const blob = new Blob([result], { type: 'text/plain' });
              item.processedBlob = blob;
              item.processedName = `transformed-${item.file.name}`;
              item.processedSize = blob.size;
              item.status = 'done';
              zip.file(`transformed-${item.file.name}`, blob);

            } else if (currentTool === 'minify') {
              // Code Minifier
              const raw = await item.file.text();
              const minified = raw.replace(/\/\*[\s\S]*?\*\/|([^:]|^)\/\/.*$/gm, '')
                                  .replace(/\s+/g, ' ')
                                  .replace(/\s*([\{\};:,])\s*/g, '$1')
                                  .trim();
              const blob = new Blob([minified], { type: 'text/plain' });
              item.processedBlob = blob;
              item.processedName = `min-${item.file.name}`;
              item.processedSize = blob.size;
              item.status = 'done';
              zip.file(`min-${item.file.name}`, blob);
            }
          } catch (err: any) {
            console.error('Error processing item:', item.file.name, err);
            item.status = 'error';
            item.errorMessage = err.message || 'Processing error';
          }
        }
      }

      setItems([...updated]);
      const finalZip = await zip.generateAsync({ type: 'blob' });
      setZipBlob(finalZip);

      // Log to activity history
      const toolNamesMap: Record<BulkToolType, string> = {
        'resize': 'Bulk Image Resizer',
        'convert': 'Bulk Format Converter',
        'compress': 'Bulk Image Compressor',
        'filter': 'Bulk Image Filters',
        'watermark': 'Bulk Image Watermarker',
        'img-to-pdf': 'Bulk Image to PDF',
        'pdf-merge': 'Bulk PDF Merger',
        'text-case': 'Bulk Text Case Converter',
        'minify': 'Bulk Code Minifier'
      };

      await logActivity({
        toolId: `bulk-${currentTool}`,
        toolName: toolNamesMap[currentTool],
        category: 'Bulk Studio',
        filesCount: items.length,
        fileNames: items.slice(0, 3).map(i => i.file.name).join(', ') + (items.length > 3 ? ` (+${items.length - 3} more)` : ''),
        details: `Batch completed with ${items.length} files.`
      });

    } catch (err: any) {
      console.error('Batch failed:', err);
      alert('Batch processing error: ' + (err.message || 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  // Canvas-based processor
  const processImageViaCanvas = (file: File): Promise<{ blob: Blob; name: string }> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (currentTool === 'resize') {
          if (resizeMode === 'scale') {
            width = Math.round(img.width * (scalePercent / 100));
            height = Math.round(img.height * (scalePercent / 100));
          } else {
            width = exactWidth;
            height = maintainAspect ? Math.round((img.height / img.width) * exactWidth) : exactHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context failed'));

        // Apply filters if filter tool
        if (currentTool === 'filter') {
          if (activeFilter === 'grayscale') ctx.filter = 'grayscale(100%)';
          else if (activeFilter === 'sepia') ctx.filter = 'sepia(100%)';
          else if (activeFilter === 'invert') ctx.filter = 'invert(100%)';
          else if (activeFilter === 'blur') ctx.filter = 'blur(4px)';
          else if (activeFilter === 'contrast') ctx.filter = 'contrast(170%) brightness(110%)';
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Apply watermark if watermark tool
        if (currentTool === 'watermark') {
          ctx.font = `bold ${(watermarkSize / 100) * canvas.width}px sans-serif`;
          ctx.fillStyle = watermarkColor;
          ctx.globalAlpha = watermarkOpacity;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(watermarkText, canvas.width / 2, canvas.height / 2);
        }

        // Determine format
        let mime = file.type || 'image/png';
        let ext = file.name.split('.').pop() || 'png';
        if (currentTool === 'convert') {
          mime = `image/${targetFormat}`;
          ext = targetFormat;
        }

        canvas.toBlob((blob) => {
          if (!blob) return reject(new Error('Blob conversion failed'));
          const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
          const outName = `${currentTool}-${baseName}.${ext}`;
          resolve({ blob, name: outName });
        }, mime, convertQuality / 100);
      };

      img.onerror = () => reject(new Error('Failed to load image for canvas'));
      img.src = URL.createObjectURL(file);
    });
  };

  const downloadZip = () => {
    if (!zipBlob) return;
    saveAs(zipBlob, `wp-toolhub-${currentTool}-batch.zip`);
  };

  const totalOriginalSize = items.reduce((acc, i) => acc + i.originalSize, 0);
  const totalProcessedSize = items.reduce((acc, i) => acc + (i.processedSize || i.originalSize), 0);
  const sizeDiff = totalOriginalSize - totalProcessedSize;
  const percentSaved = totalOriginalSize > 0 ? Math.round((sizeDiff / totalOriginalSize) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* Studio Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-zinc-900 to-zinc-900 text-white rounded-3xl p-8 md:p-10 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 text-xs font-bold rounded-full uppercase tracking-wider">
            Bulk Processing Studio
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight mt-3">
            Batch Process Files Simultaneously
          </h2>
          <p className="text-zinc-300 text-sm mt-2 leading-relaxed">
            Select multiple images, PDFs, or documents, apply unified parameters across the entire batch, and download all as a ZIP or sync directly to Google Drive, Dropbox, or OneDrive.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-radial from-emerald-400 to-transparent pointer-events-none"></div>
      </div>

      {/* Tool Selector Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'resize', label: 'Image Resize', icon: Maximize },
          { id: 'convert', label: 'Image Convert', icon: RefreshCw },
          { id: 'compress', label: 'Image Compress', icon: Minimize },
          { id: 'filter', label: 'Image Filters', icon: Palette },
          { id: 'watermark', label: 'Add Watermark', icon: FileImage },
          { id: 'img-to-pdf', label: 'Images to PDF', icon: FileText },
          { id: 'pdf-merge', label: 'PDF Merge', icon: Layers },
          { id: 'text-case', label: 'Text Case', icon: Type },
          { id: 'minify', label: 'Code Minify', icon: Code },
        ].map(t => {
          const Icon = t.icon;
          const isActive = currentTool === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setCurrentTool(t.id as BulkToolType);
                setZipBlob(null);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                  : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              <Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr,360px] gap-8">
        
        {/* Left Column: Dropzone and Queue */}
        <div className="space-y-6">
          <FileUpload
            onFilesSelected={handleFilesAdded}
            multiple
            maxFiles={50}
            accept={getAcceptedFileTypes()}
          />

          {items.length > 0 && (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h4 className="font-bold text-zinc-900 text-base">
                    Batch Queue ({items.length} files)
                  </h4>
                  <span className="text-xs text-zinc-400 font-semibold">
                    Total: {(totalOriginalSize / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={clearQueue}
                    disabled={isProcessing}
                    className="text-xs text-red-500 hover:text-red-700 font-bold px-3 py-1.5 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Progress Indicator */}
              {isProcessing && (
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                    <span className="flex items-center gap-2">
                      <RefreshCw size={14} className="animate-spin text-emerald-600" />
                      {currentProcessingName}
                    </span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="w-full bg-emerald-200/60 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-600 h-full rounded-full transition-all duration-200"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
                {items.map((item, index) => (
                  <div 
                    key={item.id}
                    className="p-3.5 bg-zinc-50 border border-zinc-200/90 rounded-2xl flex items-center gap-3 group relative transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white border border-zinc-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {item.previewUrl ? (
                        <img src={item.previewUrl} alt={item.file.name} className="w-full h-full object-cover" />
                      ) : (
                        <FileText size={22} className="text-zinc-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{item.file.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-400 font-medium">
                        <span>{(item.originalSize / 1024).toFixed(0)} KB</span>
                        {item.processedSize && (
                          <>
                            <span>→</span>
                            <span className="font-bold text-emerald-600">
                              {(item.processedSize / 1024).toFixed(0)} KB
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div>
                      {item.status === 'processing' && (
                        <RefreshCw size={16} className="animate-spin text-emerald-600" />
                      )}
                      {item.status === 'done' && (
                        <CheckCircle2 size={18} className="text-emerald-600" />
                      )}
                      {item.status === 'pending' && (
                        <button
                          onClick={() => removeItem(item.id)}
                          disabled={isProcessing}
                          className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-zinc-200/50 rounded-lg transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Completed Summary Banner */}
              {zipBlob && (
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                      <FileArchive size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-emerald-950">Batch Processing Completed!</p>
                      <p className="text-xs text-emerald-700">
                        {items.length} files processed. Total size: {(totalProcessedSize / 1024 / 1024).toFixed(2)} MB 
                        {sizeDiff > 0 && ` (${percentSaved}% reduction)`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    <button
                      onClick={downloadZip}
                      className="flex-1 sm:flex-initial px-5 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
                    >
                      <Download size={15} /> Download All (.ZIP)
                    </button>
                    <button
                      onClick={() => setIsCloudSaveOpen(true)}
                      className="flex-1 sm:flex-initial px-4 py-2.5 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Cloud size={15} /> Save to Cloud
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

        {/* Right Column: Unified Tool Settings Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-zinc-200 p-6 space-y-6 sticky top-24 shadow-sm">
            
            <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-4">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Sliders size={18} />
              </div>
              <div>
                <h4 className="font-bold text-zinc-900 text-sm">Batch Settings</h4>
                <p className="text-[11px] text-zinc-400">Applied simultaneously to all files</p>
              </div>
            </div>

            {/* 1. Resize Settings */}
            {currentTool === 'resize' && (
              <div className="space-y-4">
                <div className="flex gap-2 p-1 bg-zinc-100 rounded-xl">
                  <button
                    onClick={() => setResizeMode('scale')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      resizeMode === 'scale' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'
                    }`}
                  >
                    Scale Percentage
                  </button>
                  <button
                    onClick={() => setResizeMode('exact')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      resizeMode === 'exact' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'
                    }`}
                  >
                    Custom Dimensions
                  </button>
                </div>

                {resizeMode === 'scale' ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-500">Scaling</span>
                      <span className="text-emerald-600">{scalePercent}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="200"
                      step="5"
                      value={scalePercent}
                      onChange={(e) => setScalePercent(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                    />
                    <div className="flex justify-between text-[11px] text-zinc-400 font-semibold pt-1">
                      <span>25%</span>
                      <span>50%</span>
                      <span>75%</span>
                      <span>100% (Original)</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-zinc-500 uppercase">Width (px)</label>
                        <input
                          type="number"
                          value={exactWidth}
                          onChange={(e) => setExactWidth(parseInt(e.target.value) || 100)}
                          className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-zinc-500 uppercase">Height (px)</label>
                        <input
                          type="number"
                          value={exactHeight}
                          disabled={maintainAspect}
                          onChange={(e) => setExactHeight(parseInt(e.target.value) || 100)}
                          className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-semibold disabled:opacity-40"
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={maintainAspect}
                        onChange={(e) => setMaintainAspect(e.target.checked)}
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-zinc-300"
                      />
                      <span className="text-xs font-semibold text-zinc-700">Preserve aspect ratio</span>
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* 2. Convert Settings */}
            {currentTool === 'convert' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Target Format</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['webp', 'jpeg', 'png'] as const).map(fmt => (
                      <button
                        key={fmt}
                        onClick={() => setTargetFormat(fmt)}
                        className={`py-2 rounded-xl text-xs font-bold uppercase transition-all border ${
                          targetFormat === fmt
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-500 ring-2 ring-emerald-500/20'
                            : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-zinc-500">Quality Preset</span>
                    <span className="text-emerald-600">{convertQuality}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    step="5"
                    value={convertQuality}
                    onChange={(e) => setConvertQuality(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                </div>
              </div>
            )}

            {/* 3. Compress Settings */}
            {currentTool === 'compress' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-zinc-500">Target Max Size</span>
                    <span className="text-emerald-600">{compressMaxSizeMB} MB</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="5.0"
                    step="0.2"
                    value={compressMaxSizeMB}
                    onChange={(e) => setCompressMaxSizeMB(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-zinc-500">Max Resolution Limit</span>
                    <span className="text-emerald-600">{compressMaxResolution}px</span>
                  </div>
                  <input
                    type="range"
                    min="640"
                    max="3840"
                    step="160"
                    value={compressMaxResolution}
                    onChange={(e) => setCompressMaxResolution(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                </div>
              </div>
            )}

            {/* 4. Filter Settings */}
            {currentTool === 'filter' && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">Apply Effect</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'grayscale', label: 'Grayscale B&W' },
                    { id: 'sepia', label: 'Vintage Sepia' },
                    { id: 'contrast', label: 'High Contrast' },
                    { id: 'invert', label: 'Color Invert' },
                    { id: 'blur', label: 'Soft Blur' },
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setActiveFilter(f.id as any)}
                      className={`p-2.5 rounded-xl text-xs font-bold text-left transition-all border ${
                        activeFilter === f.id
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-500'
                          : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Watermark Settings */}
            {currentTool === 'watermark' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Watermark Text</label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-zinc-500 uppercase">Text Color</label>
                    <input
                      type="color"
                      value={watermarkColor}
                      onChange={(e) => setWatermarkColor(e.target.value)}
                      className="w-full h-9 bg-zinc-50 border border-zinc-200 rounded-xl p-1 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-500 uppercase">Opacity</span>
                      <span>{Math.round(watermarkOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={watermarkOpacity}
                      onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-zinc-100 rounded-lg accent-emerald-600 mt-3"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 6. Text Case Settings */}
            {currentTool === 'text-case' && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">Target Case Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'upper', label: 'UPPERCASE' },
                    { id: 'lower', label: 'lowercase' },
                    { id: 'title', label: 'Title Case' },
                    { id: 'camel', label: 'camelCase' },
                  ].map(c => (
                    <button
                      key={c.id}
                      onClick={() => setTextTargetCase(c.id as any)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                        textTargetCase === c.id
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-500'
                          : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Merge PDF / Img to PDF notice */}
            {['img-to-pdf', 'pdf-merge'].includes(currentTool) && (
              <div className="p-3 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs text-zinc-600">
                All {items.length} files will be compiled and merged into a single multi-page PDF document.
              </div>
            )}

            {/* Process Execution Button */}
            <button
              onClick={runBatchProcessing}
              disabled={isProcessing || items.length === 0}
              className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-40 font-bold text-sm shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="animate-spin" size={18} />
                  Processing {items.length} files...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Apply to All ({items.length})
                </>
              )}
            </button>

          </div>
        </div>

      </div>

      {/* Cloud Save Modal */}
      {zipBlob && (
        <CloudSaveModal
          isOpen={isCloudSaveOpen}
          onClose={() => setIsCloudSaveOpen(false)}
          fileName={`batch-${currentTool}-${Date.now()}.zip`}
          fileBlob={zipBlob}
          mimeType="application/zip"
          toolName={`Bulk ${currentTool.toUpperCase()}`}
        />
      )}

    </div>
  );
};
