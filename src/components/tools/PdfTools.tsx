import React, { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { FileUpload } from '../FileUpload';
import { Download, Scissors, RotateCw, FileText, Loader2, List } from 'lucide-react';

export const PdfTools: React.FC<{ mode: 'split' | 'rotate' }> = ({ mode }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [pageRange, setPageRange] = useState('1');
  const [rotation, setRotation] = useState(90);

  const handleFileSelect = (files: File[]) => {
    setFile(files[0]);
  };

  const process = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const pdfBytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(pdfBytes);
      
      if (mode === 'split') {
        const newPdf = await PDFDocument.create();
        const pages = pageRange.split(',').map(p => parseInt(p.trim()) - 1);
        const copiedPages = await newPdf.copyPages(pdf, pages);
        copiedPages.forEach(p => newPdf.addPage(p));
        const bytes = await newPdf.save();
        download(bytes, 'split.pdf');
      } else {
        const pages = pdf.getPages();
        pages.forEach(p => p.setRotation(degrees(p.getRotation().angle + rotation)));
        const bytes = await pdf.save();
        download(bytes, 'rotated.pdf');
      }
    } catch (error) {
      console.error(error);
      alert('Operation failed. Check page numbers.');
    } finally {
      setLoading(false);
    }
  };

  const download = (bytes: Uint8Array, name: string) => {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      {!file ? (
        <FileUpload 
          onFilesSelected={handleFileSelect} 
          accept={{ 'application/pdf': ['.pdf'] }} 
        />
      ) : (
        <div className="space-y-6">
          <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center">
              <FileText size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-zinc-900 truncate">{file.name}</h3>
              <p className="text-sm text-zinc-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button onClick={() => setFile(null)} className="text-xs font-bold text-red-500 hover:underline">Change</button>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-zinc-200 space-y-6">
            {mode === 'split' ? (
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                  <List size={16} className="text-emerald-600" />
                  Pages to Extract (e.g. 1,2,5)
                </label>
                <input 
                  type="text" 
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  className="w-full px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xl font-bold"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900 flex items-center gap-2">
                  <RotateCw size={16} className="text-emerald-600" />
                  Rotation Angle
                </label>
                <select 
                  value={rotation}
                  onChange={(e) => setRotation(parseInt(e.target.value))}
                  className="w-full px-5 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-emerald-500 text-xl font-bold"
                >
                  <option value="90">90° Clockwise</option>
                  <option value="180">180° Flip</option>
                  <option value="270">90° Counter-Clockwise</option>
                </select>
              </div>
            )}

            <button
              onClick={process}
              disabled={loading}
              className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (mode === 'split' ? <Scissors size={20} /> : <RotateCw size={20} />)}
              {mode === 'split' ? 'Extract Pages' : 'Rotate PDF'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
