import React, { useState, useRef } from 'react';
import { FileImage, Type, Download, Palette, Move, Trash2, FileArchive, RefreshCw } from 'lucide-react';
import { FileUpload } from '../FileUpload';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const ImageWatermark: React.FC = () => {
  const [images, setImages] = useState<{ id: string; file: File; preview: string }[]>([]);
  const [text, setText] = useState('WP ToolHub');
  const [color, setColor] = useState('#ffffff');
  const [opacity, setOpacity] = useState(0.5);
  const [size, setSize] = useState(40);
  const [processing, setProcessing] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = (files: File[]) => {
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImages(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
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
            ctx.drawImage(img, 0, 0);
            ctx.font = `${(size / 100) * img.width}px Inter, sans-serif`;
            ctx.fillStyle = color;
            ctx.globalAlpha = opacity;
            ctx.textAlign = 'center';
            ctx.fillText(text, canvas.width / 2, canvas.height / 2);
          }
          
          const dataUrl = canvas.toDataURL('image/png');
          const base64 = dataUrl.split(',')[1];
          zip.file(`watermarked-${imgData.file.name}`, base64, { base64: true });
          resolve();
        };
        img.src = imgData.preview;
      });
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'watermarked-images.zip');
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
                  <div 
                    className="absolute inset-0 pointer-events-none flex items-center justify-center font-bold text-center"
                    style={{ color, opacity, fontSize: `${size / 4}px` }}
                  >
                    {text}
                  </div>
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
              <div className="flex items-center gap-2 text-zinc-900 font-bold mb-4">
                <Palette size={20} className="text-emerald-600" />
                Watermark Style
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">Watermark Text</label>
                <input 
                  type="text" 
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">Text Color</label>
                <input 
                  type="color" 
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-10 p-1 bg-zinc-50 border border-zinc-200 rounded-xl cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <label className="text-zinc-500 uppercase">Opacity</label>
                  <span className="text-emerald-600">{Math.round(opacity * 100)}%</span>
                </div>
                <input 
                  type="range" 
                  min="0.1" 
                  max="1" 
                  step="0.1"
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <label className="text-zinc-500 uppercase">Relative Size</label>
                  <span className="text-emerald-600">{size}%</span>
                </div>
                <input 
                  type="range" 
                  min="5" 
                  max="100" 
                  value={size}
                  onChange={(e) => setSize(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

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
