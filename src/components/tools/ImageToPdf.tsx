import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { FileUpload } from '../FileUpload';
import { Download, FileText, Trash2, MoveUp, MoveDown } from 'lucide-react';

export const ImageToPdf: React.FC = () => {
  const [images, setImages] = useState<{ id: string; file: File; preview: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (files: File[]) => {
    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file)
    }));
    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const move = (index: number, direction: 'up' | 'down') => {
    const newImages = [...images];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    setImages(newImages);
  };

  const generatePdf = async () => {
    if (images.length === 0) return;
    setLoading(true);

    try {
      const pdf = new jsPDF();
      
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        const imageData = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(img.file);
        });

        if (i > 0) pdf.addPage();
        
        const imgProps = pdf.getImageProperties(imageData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        pdf.addImage(imageData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      }

      pdf.save('converted-images.pdf');
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <FileUpload 
        onFilesSelected={handleFileSelect} 
        multiple 
        accept={{ 'image/*': ['.png', '.jpg', '.jpeg'] }} 
      />

      {images.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-zinc-900 flex items-center gap-2">
              <FileText size={20} className="text-emerald-600" />
              Document Pages ({images.length})
            </h4>
            <div className="flex gap-3">
              <button 
                onClick={() => setImages([])}
                className="text-sm text-red-500 hover:text-red-600 font-medium"
              >
                Clear All
              </button>
              <button
                onClick={generatePdf}
                disabled={loading}
                className="px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-medium flex items-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {loading ? 'Generating...' : <><Download size={18} /> Download PDF</>}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {images.map((img, idx) => (
              <div key={img.id} className="group relative aspect-[3/4] bg-zinc-50 rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
                <img src={img.preview} alt="Page" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                  <div className="flex gap-1">
                    <button onClick={() => move(idx, 'up')} className="p-1.5 bg-white/20 hover:bg-white/40 text-white rounded-lg backdrop-blur-sm"><MoveUp size={16} /></button>
                    <button onClick={() => move(idx, 'down')} className="p-1.5 bg-white/20 hover:bg-white/40 text-white rounded-lg backdrop-blur-sm"><MoveDown size={16} /></button>
                  </div>
                  <button 
                    onClick={() => removeImage(img.id)}
                    className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-xl shadow-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                  PAGE {idx + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
