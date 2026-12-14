import React, { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { FileUpload } from '../FileUpload';
import { Download, FileDown, Loader2 } from 'lucide-react';

// Set worker path
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export const PdfToImage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = async (files: File[]) => {
    const f = files[0];
    setFile(f);
    setLoading(true);
    setPreviews([]);

    try {
      const arrayBuffer = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const newPreviews: string[] = [];

      for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          await page.render({ canvasContext: context, viewport, canvas }).promise;
          newPreviews.push(canvas.toDataURL('image/png'));
        }
      }
      setPreviews(newPreviews);
    } catch (error) {
      console.error(error);
      alert('Failed to load PDF');
    } finally {
      setLoading(false);
    }
  };

  const downloadAll = () => {
    previews.forEach((p, idx) => {
      const link = document.createElement('a');
      link.download = `page-${idx + 1}.png`;
      link.href = p;
      link.click();
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {!file ? (
        <FileUpload 
          onFilesSelected={handleFileSelect} 
          accept={{ 'application/pdf': ['.pdf'] }} 
        />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-zinc-900">PDF Pages Preview</h4>
            <div className="flex gap-3">
              <button 
                onClick={() => { setFile(null); setPreviews([]); }}
                className="text-sm text-zinc-500 hover:text-zinc-700 font-medium"
              >
                Change File
              </button>
              <button
                onClick={downloadAll}
                disabled={previews.length === 0}
                className="px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                <Download size={18} />
                Download All Pages
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="animate-spin text-emerald-600" size={40} />
              <p className="text-zinc-500 font-medium">Rendering PDF pages...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {previews.map((p, idx) => (
                <div key={idx} className="group relative aspect-[3/4] bg-zinc-50 rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
                  <img src={p} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <a 
                      href={p} 
                      download={`page-${idx + 1}.png`}
                      className="p-3 bg-white text-emerald-600 rounded-xl shadow-lg hover:scale-110 transition-all"
                    >
                      <Download size={20} />
                    </a>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                    PAGE {idx + 1}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
