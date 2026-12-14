import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, File as FileIcon, Cloud, FolderOpen, HardDrive } from 'lucide-react';
import { cn } from '../lib/utils';
import { CloudStoragePickerModal } from './cloud/CloudStoragePickerModal';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  accept?: Record<string, string[]>;
  multiple?: boolean;
  maxFiles?: number;
  className?: string;
  allowCloudImport?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFilesSelected,
  accept,
  multiple = false,
  maxFiles = 20,
  className,
  allowCloudImport = true
}) => {
  const [isCloudPickerOpen, setIsCloudPickerOpen] = useState(false);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onFilesSelected,
    accept,
    multiple,
    maxFiles
  });

  // Infer filter type from accept prop
  const isImageOnly = accept && Object.keys(accept).some(k => k.startsWith('image/'));
  const isPdfOnly = accept && Object.keys(accept).some(k => k.includes('pdf'));
  const filterType = isImageOnly ? 'image' : isPdfOnly ? 'pdf' : 'all';

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-3xl p-8 transition-all cursor-pointer text-center group bg-white/70 hover:bg-white shadow-sm",
          isDragActive 
            ? "border-emerald-500 bg-emerald-50/50 scale-[0.99]" 
            : "border-zinc-200/90 hover:border-emerald-500 hover:shadow-md",
          className
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform shadow-sm">
            <Upload size={26} />
          </div>
          <div>
            <p className="text-zinc-900 font-bold text-base">
              {isDragActive ? "Drop files right here" : "Click to browse or drag and drop files"}
            </p>
            <p className="text-zinc-500 text-xs mt-1">
              {multiple ? `Select multiple files (up to ${maxFiles} at once)` : "Supports high-resolution images, documents & PDFs"}
            </p>
          </div>
        </div>
      </div>

      {allowCloudImport && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mr-1">
            Or import from:
          </span>
          
          <button
            type="button"
            onClick={() => setIsCloudPickerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-zinc-200 hover:border-emerald-400 rounded-xl text-xs font-semibold text-zinc-700 hover:text-emerald-700 hover:bg-emerald-50/40 transition-all shadow-2xs"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 87.3 78" fill="none">
              <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.9 2.5 3.2 3.3l12.3-21.3H6.6c0 1.5.4 3 1.2 4.35l-1.2 7z" fill="#0066DA"/>
              <path d="M43.65 25 24.3 58.2h38.7l19.35-33.2H43.65z" fill="#00AC47"/>
              <path d="m74.1 76.8 3.85-6.65c.8-1.4 1.2-2.9 1.2-4.35H59.8l12.3 21.3c1.3-.8 2.4-1.9 3.2-3.3l-1.2-7z" fill="#EA4335"/>
              <path d="m43.65 25 19.35-33.2C61.7.6 60.2.1 58.7.1H28.6c-1.5 0-3 .5-4.3 1.3L43.65 25z" fill="#00832D"/>
              <path d="M59.8 65.8H26.05L6.7 32.6 26.05.1h30.15L75.55 32.6 59.8 65.8z" fill="#26842A"/>
              <path d="m82.35 32.6-12.3-21.3c-.8-1.4-1.9-2.5-3.2-3.3L47.5 41.2l12.3 21.3h19.35c0-1.5-.4-3-1.2-4.35l4.4-25.55z" fill="#FFBA00"/>
            </svg>
            Google Drive
          </button>

          <button
            type="button"
            onClick={() => setIsCloudPickerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-zinc-200 hover:border-blue-400 rounded-xl text-xs font-semibold text-zinc-700 hover:text-blue-700 hover:bg-blue-50/40 transition-all shadow-2xs"
          >
            <svg className="w-3.5 h-3.5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 2l6 4-6 4-6-4 6-4zm12 0l6 4-6 4-6-4 6-4zM0 14l6-4 6 4-6 4-6-4zm24 0l-6-4-6 4 6 4 6-4zm-12 1.5l6-4 6 4-6 4-6-4zm0 2.5l-6-4-1.5 1 7.5 5 7.5-5-1.5-1-6 4z" />
            </svg>
            Dropbox
          </button>

          <button
            type="button"
            onClick={() => setIsCloudPickerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-zinc-200 hover:border-sky-400 rounded-xl text-xs font-semibold text-zinc-700 hover:text-sky-700 hover:bg-sky-50/40 transition-all shadow-2xs"
          >
            <svg className="w-3.5 h-3.5 text-sky-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
            </svg>
            OneDrive
          </button>
        </div>
      )}

      {/* Cloud Storage Picker Modal */}
      <CloudStoragePickerModal
        isOpen={isCloudPickerOpen}
        onClose={() => setIsCloudPickerOpen(false)}
        onFilesSelected={(files) => {
          onFilesSelected(files);
          setIsCloudPickerOpen(false);
        }}
        multiple={multiple}
        filterType={filterType}
      />
    </div>
  );
};
