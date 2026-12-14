import React, { useState, useRef } from 'react';
import { FileUpload } from '../FileUpload';
import { Download, RotateCw, RotateCcw, ArrowRightLeft, ArrowUpDown, Trash2, FileArchive, RefreshCw } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const ImageRotate: React.FC = () => {
  const [images, setImages] = useState<{ id: string; file: File; preview: string; rotation: number; flipH: boolean; flipV: boolean }[]>([]);
  const [batchRotation, setBatchRotation] = useState(0);
  const [batchFlipH, setBatchFlipH] = useState(false);
  const [batchFlipV, setBatchFlipV] = useState(false);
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
          preview: e.target?.result as string,
          rotation: 0,
          flipH: false,
          flipV: false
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
          const rotation = (imgData.rotation + batchRotation) % 360;
          const flipH = imgData.flipH !== batchFlipH;
          const flipV = imgData.flipV !== batchFlipV;

          if (rotation % 180 === 0) {
            canvas.width = img.width;
            canvas.height = img.height;
          } else {
            canvas.width = img.height;
            canvas.height = img.width;
          }

          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.save();
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate((rotation * Math.PI) / 180);
            ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
            ctx.drawImage(img, -img.width / 2, -img.height / 2);
            ctx.restore();
          }
          
          const dataUrl = canvas.toDataURL('image/png');
          const base64 = dataUrl.split(',')[1];
          zip.file(`rotated-${imgData.file.name}`, base64, { base64: true });
          resolve();
        };
        img.src = imgData.preview;
      });
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'rotated-images.zip');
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
                  <div 
                    className="w-full h-full transition-transform duration-300 flex items-center justify-center p-4"
                    style={{ 
                      transform: `rotate(${img.rotation + batchRotation}deg) scale(${img.flipH !== batchFlipH ? -1 : 1}, ${img.flipV !== batchFlipV ? -1 : 1})` 
                    }}
                  >
                    <img src={img.preview} alt="Preview" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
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
                <RotateCw size={20} className="text-emerald-600" />
                Batch Actions
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setBatchRotation(prev => (prev - 90) % 360)}
                  className="p-4 bg-zinc-50 border border-zinc-200 rounded-2xl flex flex-col items-center gap-2 hover:bg-zinc-100 transition-all"
                >
                  <RotateCcw size={24} className="text-emerald-600" />
                  <span className="text-xs font-bold text-zinc-500 uppercase">-90°</span>
                </button>
                <button 
                  onClick={() => setBatchRotation(prev => (prev + 90) % 360)}
                  className="p-4 bg-zinc-50 border border-zinc-200 rounded-2xl flex flex-col items-center gap-2 hover:bg-zinc-100 transition-all"
                >
                  <RotateCw size={24} className="text-emerald-600" />
                  <span className="text-xs font-bold text-zinc-500 uppercase">+90°</span>
                </button>
                <button 
                  onClick={() => setBatchFlipH(prev => !prev)}
                  className={`p-4 border rounded-2xl flex flex-col items-center gap-2 transition-all ${batchFlipH ? 'bg-emerald-50 border-emerald-200' : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100'}`}
                >
                  <ArrowRightLeft size={24} className={batchFlipH ? 'text-emerald-600' : 'text-zinc-400'} />
                  <span className="text-xs font-bold text-zinc-500 uppercase">Flip H</span>
                </button>
                <button 
                  onClick={() => setBatchFlipV(prev => !prev)}
                  className={`p-4 border rounded-2xl flex flex-col items-center gap-2 transition-all ${batchFlipV ? 'bg-emerald-50 border-emerald-200' : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100'}`}
                >
                  <ArrowUpDown size={24} className={batchFlipV ? 'text-emerald-600' : 'text-zinc-400'} />
                  <span className="text-xs font-bold text-zinc-500 uppercase">Flip V</span>
                </button>
              </div>

              <button
                onClick={processAndDownloadAll}
                disabled={processing || images.length === 0}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {processing ? <RefreshCw className="animate-spin" size={20} /> : <FileArchive size={20} />}
                Rotate All & Download ZIP
              </button>
            </div>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
