import React, { useState, useRef } from 'react';
import { FileUpload } from '../FileUpload';
import { Download, Palette, Sliders, RefreshCw, Trash2, FileArchive } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const ImageFilter: React.FC = () => {
  const [images, setImages] = useState<{ id: string; file: File; preview: string }[]>([]);
  const [filters, setFilters] = useState({
    grayscale: 0,
    sepia: 0,
    invert: 0,
    blur: 0,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    hue: 0
  });
  const [processing, setProcessing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (files: File[]) => {
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const id = Math.random().toString(36).substr(2, 9);
        setImages(prev => [...prev, {
          id,
          file,
          preview: e.target?.result as string
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const filterString = `
    grayscale(${filters.grayscale}%)
    sepia(${filters.sepia}%)
    invert(${filters.invert}%)
    blur(${filters.blur}px)
    brightness(${filters.brightness}%)
    contrast(${filters.contrast}%)
    saturate(${filters.saturate}%)
    hue-rotate(${filters.hue}deg)
  `;

  const processAndDownloadAll = async () => {
    if (images.length === 0 || !canvasRef.current) return;
    setProcessing(true);
    const zip = new JSZip();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    for (const imgData of images) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          canvas.width = img.width;
          canvas.height = img.height;
          if (ctx) {
            ctx.filter = filterString;
            ctx.drawImage(img, 0, 0);
          }
          
          const dataUrl = canvas.toDataURL('image/png');
          const base64 = dataUrl.split(',')[1];
          zip.file(`filtered-${imgData.file.name}`, base64, { base64: true });
          resolve();
        };
        img.src = imgData.preview;
      });
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'filtered-images.zip');
    setProcessing(false);
  };

  const reset = () => {
    setFilters({
      grayscale: 0,
      sepia: 0,
      invert: 0,
      blur: 0,
      brightness: 100,
      contrast: 100,
      saturate: 100,
      hue: 0
    });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <FileUpload 
        onFilesSelected={handleFileSelect} 
        multiple
        accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }} 
      />

      {images.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr,350px] gap-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-zinc-900">Queue ({images.length})</h4>
              <button onClick={() => setImages([])} className="text-sm text-red-500 font-medium">Clear All</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {images.map((img) => (
                <div key={img.id} className="group relative aspect-square bg-zinc-50 rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
                  <img 
                    src={img.preview} 
                    alt="Preview" 
                    className="w-full h-full object-cover" 
                    style={{ filter: filterString }}
                    referrerPolicy="no-referrer" 
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => removeImage(img.id)}
                      className="p-2 bg-red-500 text-white rounded-xl shadow-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-zinc-200 space-y-6 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-zinc-900 font-bold">
                  <Sliders size={20} className="text-emerald-600" />
                  Adjustments
                </div>
                <button onClick={reset} className="text-xs font-bold text-emerald-600 hover:underline">Reset</button>
              </div>

              {[
                { id: 'brightness', label: 'Brightness', min: 0, max: 200, unit: '%' },
                { id: 'contrast', label: 'Contrast', min: 0, max: 200, unit: '%' },
                { id: 'saturate', label: 'Saturation', min: 0, max: 200, unit: '%' },
                { id: 'grayscale', label: 'Grayscale', min: 0, max: 100, unit: '%' },
                { id: 'sepia', label: 'Sepia', min: 0, max: 100, unit: '%' },
                { id: 'invert', label: 'Invert', min: 0, max: 100, unit: '%' },
                { id: 'blur', label: 'Blur', min: 0, max: 20, unit: 'px' },
                { id: 'hue', label: 'Hue Rotate', min: 0, max: 360, unit: 'deg' },
              ].map((f) => (
                <div key={f.id} className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <label className="text-zinc-500 uppercase tracking-wider">{f.label}</label>
                    <span className="text-emerald-600">{(filters as any)[f.id]}{f.unit}</span>
                  </div>
                  <input 
                    type="range" 
                    min={f.min} 
                    max={f.max} 
                    value={(filters as any)[f.id]}
                    onChange={(e) => setFilters(prev => ({ ...prev, [f.id]: parseInt(e.target.value) }))}
                    className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                </div>
              ))}

              <button
                onClick={processAndDownloadAll}
                disabled={processing || images.length === 0}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {processing ? <RefreshCw className="animate-spin" size={20} /> : <FileArchive size={20} />}
                Apply to All & Download ZIP
              </button>
            </div>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
