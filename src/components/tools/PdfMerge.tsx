import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { FileUpload } from '../FileUpload';
import { Download, FileText, Trash2, MoveUp, MoveDown, Plus, Loader2 } from 'lucide-react';

export const PdfMerge: React.FC = () => {
  const [files, setFiles] = useState<{ id: string; file: File }[]>([]);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (newFiles: File[]) => {
    setFiles(prev => [
      ...prev,
      ...newFiles.map(f => ({ id: Math.random().toString(36).substr(2, 9), file: f }))
    ]);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const moveFile = (idx: number, direction: 'up' | 'down') => {
    const newFiles = [...files];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx >= 0 && targetIdx < newFiles.length) {
      [newFiles[idx], newFiles[targetIdx]] = [newFiles[targetIdx], newFiles[idx]];
      setFiles(newFiles);
    }
  };

  const mergePdfs = async () => {
    if (files.length < 2) return;
    setLoading(true);
    try {
      const mergedPdf = await PDFDocument.create();
      for (const f of files) {
        const pdfBytes = await f.file.arrayBuffer();
        const pdf = await PDFDocument.load(pdfBytes);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'merged.pdf';
      link.click();
    } catch (error) {
      console.error(error);
      alert('Failed to merge PDFs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <FileUpload 
        onFilesSelected={handleFileSelect} 
        multiple
        accept={{ 'application/pdf': ['.pdf'] }} 
      />

      {files.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-zinc-900">PDF Queue ({files.length})</h4>
            <button onClick={() => setFiles([])} className="text-sm text-red-500 font-medium">Clear All</button>
          </div>

          <div className="space-y-3">
            {files.map((f, idx) => (
              <div key={f.id} className="bg-white border border-zinc-200 p-4 rounded-2xl flex items-center gap-4 group">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-zinc-900 truncate">{f.file.name}</p>
                  <p className="text-xs text-zinc-500">{(f.file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => moveFile(idx, 'up')} disabled={idx === 0} className="p-2 text-zinc-400 hover:text-emerald-600 disabled:opacity-30"><MoveUp size={18} /></button>
                  <button onClick={() => moveFile(idx, 'down')} disabled={idx === files.length - 1} className="p-2 text-zinc-400 hover:text-emerald-600 disabled:opacity-30"><MoveDown size={18} /></button>
                  <button onClick={() => removeFile(f.id)} className="p-2 text-zinc-400 hover:text-red-500"><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={mergePdfs}
            disabled={loading || files.length < 2}
            className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
            Merge {files.length} PDFs
          </button>
        </div>
      )}
    </div>
  );
};
