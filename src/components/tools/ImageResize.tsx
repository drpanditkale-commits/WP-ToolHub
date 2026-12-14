import React, { useState, useRef } from 'react';
import { FileUpload } from '../FileUpload';
import { Download, Maximize2, Settings2, RefreshCw, Trash2, FileArchive } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const ImageResize: React.FC = () => {
  const [images, setImages] = useState<{ id: string; file: File; preview: string; dimensions: { w: number; h: number } }[]>([]);
  const [newDimensions, setNewDimensions] = useState({ width: 0, height: 0 });
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [format, setFormat] = useState('image/png');
  const [quality, setQuality] = useState(0.9);
  const [processing, setProcessing] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (files: File[]) => {
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const id = Math.random().toString(36).substr(2, 9);
          setImages(prev => [...prev, {
            id,
            file,
            preview: e.target?.result as string,
            dimensions: { w: img.width, h: img.height }
          }]);
          
          // Set initial dimensions if it's the first image
          if (images.length === 0 && newDimensions.width === 0) {
            setNewDimensions({ width: img.width, height: img.height });
          }
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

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
          let targetW = newDimensions.width;
          let targetH = newDimensions.height;

          if (maintainAspectRatio) {
            const ratio = imgData.dimensions.w / imgData.dimensions.h;
            if (targetW / targetH > ratio) {
              targetW = targetH * ratio;
            } else {
              targetH = targetW / ratio;
            }
          }

          canvas.width = targetW;
          canvas.height = targetH;
          ctx?.drawImage(img, 0, 0, targetW, targetH);
          
          const dataUrl = canvas.toDataURL(format, quality);
          const base64 = dataUrl.split(',')[1];
          const ext = format.split('/')[1];
          zip.file(`resized-${imgData.file.name.split('.')[0]}.${ext}`, base64, { base64: true });
          resolve();
        };
        img.src = imgData.preview;
      });
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'resized-images.zip');
    setProcessing(false);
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
                  <img src={img.preview} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => removeImage(img.id)}
                      className="p-2 bg-red-500 text-white rounded-xl shadow-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 bg-black/50 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded-lg truncate">
                    {img.dimensions.w}x{img.dimensions.h}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-zinc-200 space-y-6 sticky top-24">
              <div className="flex items-center gap-2 text-zinc-900 font-bold mb-4">
                <Settings2 size={20} className="text-emerald-600" />
                Batch Settings
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700">Max Width</label>
                  <input 
                    type="number" 
                    value={newDimensions.width}
                    onChange={(e) => setNewDimensions(prev => ({ ...prev, width: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-700">Max Height</label>
                  <input 
                    type="number" 
                    value={newDimensions.height}
                    onChange={(e) => setNewDimensions(prev => ({ ...prev, height: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={maintainAspectRatio}
                  onChange={(e) => setMaintainAspectRatio(e.target.checked)}
                  className="w-5 h-5 rounded border-zinc-300 text-emerald-600"
                />
                <span className="text-sm text-zinc-700 font-medium">Maintain Aspect Ratio</span>
              </label>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Output Format</label>
                <select 
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none"
                >
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>

              <button
                onClick={processAndDownloadAll}
                disabled={processing || images.length === 0}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {processing ? <RefreshCw className="animate-spin" size={20} /> : <FileArchive size={20} />}
                Process & Download ZIP
              </button>
            </div>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
