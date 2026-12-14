import React, { useState } from 'react';
import imageCompression from 'browser-image-compression';
import { FileUpload } from '../FileUpload';
import { Download, Sliders, RefreshCw, FileArchive, Trash2, CheckCircle2 } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const ImageCompress: React.FC = () => {
  const [images, setImages] = useState<{ id: string; file: File; preview: string; compressed?: Blob; size: number; compressedSize?: number }[]>([]);
  const [maxSizeMB, setMaxSizeMB] = useState(1);
  const [maxWidthOrHeight, setMaxWidthOrHeight] = useState(1920);
  const [processing, setProcessing] = useState(false);

  const handleFileSelect = (files: File[]) => {
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImages(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview: e.target?.result as string,
          size: file.size
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const compressAll = async () => {
    if (images.length === 0) return;
    setProcessing(true);
    
    const options = {
      maxSizeMB,
      maxWidthOrHeight,
      useWebWorker: true,
    };

    const zip = new JSZip();
    const updatedImages = [...images];

    for (let i = 0; i < updatedImages.length; i++) {
      try {
        const compressedFile = await imageCompression(updatedImages[i].file, options);
        updatedImages[i].compressed = compressedFile;
        updatedImages[i].compressedSize = compressedFile.size;
        zip.file(`compressed-${updatedImages[i].file.name}`, compressedFile);
      } catch (error) {
        console.error('Compression error:', error);
      }
    }

    setImages(updatedImages);
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'compressed-images.zip');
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {images.map((img) => (
                <div key={img.id} className="bg-white border border-zinc-200 p-4 rounded-3xl flex items-center gap-4 group relative">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-zinc-50 border border-zinc-100 flex-shrink-0">
                    <img src={img.preview} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-zinc-900 truncate">{img.file.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-zinc-500">{(img.size / 1024 / 1024).toFixed(2)}MB</span>
                      {img.compressedSize && (
                        <>
                          <span className="text-zinc-300">→</span>
                          <span className="text-xs font-bold text-emerald-600">{(img.compressedSize / 1024 / 1024).toFixed(2)}MB</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={() => removeImage(img.id)}
                    className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                  {img.compressed && (
                    <div className="absolute top-2 right-2 text-emerald-500">
                      <CheckCircle2 size={16} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-zinc-200 space-y-6 sticky top-24">
              <div className="flex items-center gap-2 text-zinc-900 font-bold mb-4">
                <Sliders size={20} className="text-emerald-600" />
                Compression Settings
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <label className="text-zinc-500 uppercase">Max File Size</label>
                  <span className="text-emerald-600">{maxSizeMB} MB</span>
                </div>
                <input 
                  type="range" 
                  min="0.1" 
                  max="10" 
                  step="0.1"
                  value={maxSizeMB}
                  onChange={(e) => setMaxSizeMB(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <label className="text-zinc-500 uppercase">Max Resolution</label>
                  <span className="text-emerald-600">{maxWidthOrHeight}px</span>
                </div>
                <input 
                  type="range" 
                  min="500" 
                  max="4000" 
                  step="100"
                  value={maxWidthOrHeight}
                  onChange={(e) => setMaxWidthOrHeight(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

              <button
                onClick={compressAll}
                disabled={processing || images.length === 0}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {processing ? <RefreshCw className="animate-spin" size={20} /> : <FileArchive size={20} />}
                Compress All & Download ZIP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
