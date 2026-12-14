import React, { useState } from 'react';
import { FileUpload } from '../FileUpload';
import { Download, RefreshCw, FileType, Trash2, FileArchive } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const ImageConvert: React.FC = () => {
  const [images, setImages] = useState<{ id: string; file: File; preview: string }[]>([]);
  const [targetFormat, setTargetFormat] = useState('image/png');
  const [processing, setProcessing] = useState(false);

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

  const convertAndDownloadAll = async () => {
    if (images.length === 0) return;
    setProcessing(true);
    const zip = new JSZip();

    for (const imgData of images) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0);
          
          const dataUrl = canvas.toDataURL(targetFormat);
          const base64 = dataUrl.split(',')[1];
          const ext = targetFormat.split('/')[1];
          zip.file(`${imgData.file.name.split('.')[0]}.${ext}`, base64, { base64: true });
          resolve();
        };
        img.src = imgData.preview;
      });
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'converted-images.zip');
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
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-zinc-200 space-y-6 sticky top-24">
              <div className="flex items-center gap-2 text-zinc-900 font-bold mb-4">
                <FileType size={20} className="text-emerald-600" />
                Convert Settings
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Target Format</label>
                <select 
                  value={targetFormat}
                  onChange={(e) => setTargetFormat(e.target.value)}
                  className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl outline-none"
                >
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>

              <button
                onClick={convertAndDownloadAll}
                disabled={processing || images.length === 0}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {processing ? <RefreshCw className="animate-spin" size={20} /> : <FileArchive size={20} />}
                Convert All & Download ZIP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
