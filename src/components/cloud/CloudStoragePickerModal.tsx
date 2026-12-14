import React, { useState, useEffect } from 'react';
import { 
  Cloud, 
  HardDrive, 
  Check, 
  Folder, 
  FileText, 
  Image as ImageIcon, 
  File, 
  Download, 
  X, 
  Loader2, 
  Plus, 
  CheckCircle2, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { 
  CloudAccount, 
  CloudFile, 
  getCloudAccounts, 
  getCloudFiles, 
  connectCloudAccount, 
  cloudFileToFile 
} from '../../lib/cloudService';
import { useAuth } from '../../context/AuthContext';

interface CloudStoragePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFilesSelected: (files: File[]) => void;
  multiple?: boolean;
  filterType?: 'image' | 'pdf' | 'text' | 'all';
  title?: string;
}

export const CloudStoragePickerModal: React.FC<CloudStoragePickerModalProps> = ({
  isOpen,
  onClose,
  onFilesSelected,
  multiple = false,
  filterType = 'all',
  title = 'Import from Cloud Storage'
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'user_demo_101';

  const [activeProvider, setActiveProvider] = useState<'google_drive' | 'dropbox' | 'onedrive'>('google_drive');
  const [accounts, setAccounts] = useState<CloudAccount[]>([]);
  const [files, setFiles] = useState<CloudFile[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadAccounts();
    }
  }, [isOpen, userId]);

  useEffect(() => {
    if (isOpen) {
      loadFiles();
      setSelectedFileIds([]);
    }
  }, [activeProvider, isOpen]);

  const loadAccounts = async () => {
    const accs = await getCloudAccounts(userId);
    setAccounts(accs);
  };

  const loadFiles = async () => {
    setLoading(true);
    try {
      const cloudFiles = await getCloudFiles(userId, activeProvider, filterType);
      setFiles(cloudFiles);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const currentAccount = accounts.find(a => a.provider === activeProvider && a.is_connected);

  const handleConnectProvider = async () => {
    setConnecting(true);
    try {
      const updated = await connectCloudAccount(
        userId, 
        activeProvider,
        user?.email || `${activeProvider}.user@wptoolhub.com`,
        activeProvider === 'google_drive' ? 'Google Drive (Connected)' : activeProvider === 'dropbox' ? 'Dropbox (Connected)' : 'OneDrive (Connected)'
      );
      setAccounts(updated);
      await loadFiles();
    } catch (err) {
      console.error(err);
    } finally {
      setConnecting(false);
    }
  };

  const toggleSelect = (id: string) => {
    if (multiple) {
      setSelectedFileIds(prev => 
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      );
    } else {
      setSelectedFileIds([id]);
    }
  };

  const handleImport = async () => {
    if (selectedFileIds.length === 0) return;
    setImporting(true);
    try {
      const selectedCloudFiles = files.filter(f => selectedFileIds.includes(f.id));
      const convertedFiles: File[] = [];

      for (const cf of selectedCloudFiles) {
        const file = await cloudFileToFile(cf);
        convertedFiles.push(file);
      }

      onFilesSelected(convertedFiles);
      onClose();
    } catch (err) {
      console.error('Failed to import files:', err);
      alert('Failed to import some cloud files.');
    } finally {
      setImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-zinc-200 shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Cloud size={22} />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-lg">{title}</h3>
              <p className="text-xs text-zinc-500">Pick files directly from your cloud storage accounts</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cloud Provider Tabs */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-zinc-100 bg-zinc-50/70">
          <button
            onClick={() => setActiveProvider('google_drive')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-t-xl text-sm font-semibold transition-all border-b-2 ${
              activeProvider === 'google_drive'
                ? 'bg-white text-emerald-600 border-emerald-600 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800 border-transparent'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 87.3 78" fill="none">
              <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.9 2.5 3.2 3.3l12.3-21.3H6.6c0 1.5.4 3 1.2 4.35l-1.2 7z" fill="#0066DA"/>
              <path d="M43.65 25 24.3 58.2h38.7l19.35-33.2H43.65z" fill="#00AC47"/>
              <path d="m74.1 76.8 3.85-6.65c.8-1.4 1.2-2.9 1.2-4.35H59.8l12.3 21.3c1.3-.8 2.4-1.9 3.2-3.3l-1.2-7z" fill="#EA4335"/>
              <path d="m43.65 25 19.35-33.2C61.7.6 60.2.1 58.7.1H28.6c-1.5 0-3 .5-4.3 1.3L43.65 25z" fill="#00832D"/>
              <path d="M59.8 65.8H26.05L6.7 32.6 26.05.1h30.15L75.55 32.6 59.8 65.8z" fill="#26842A"/>
              <path d="m82.35 32.6-12.3-21.3c-.8-1.4-1.9-2.5-3.2-3.3L47.5 41.2l12.3 21.3h19.35c0-1.5-.4-3-1.2-4.35l4.4-25.55z" fill="#FFBA00"/>
            </svg>
            Google Drive
            {accounts.some(a => a.provider === 'google_drive' && a.is_connected) && (
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            )}
          </button>

          <button
            onClick={() => setActiveProvider('dropbox')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-t-xl text-sm font-semibold transition-all border-b-2 ${
              activeProvider === 'dropbox'
                ? 'bg-white text-blue-600 border-blue-600 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800 border-transparent'
            }`}
          >
            <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 2l6 4-6 4-6-4 6-4zm12 0l6 4-6 4-6-4 6-4zM0 14l6-4 6 4-6 4-6-4zm24 0l-6-4-6 4 6 4 6-4zm-12 1.5l6-4 6 4-6 4-6-4zm0 2.5l-6-4-1.5 1 7.5 5 7.5-5-1.5-1-6 4z" />
            </svg>
            Dropbox
            {accounts.some(a => a.provider === 'dropbox' && a.is_connected) && (
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            )}
          </button>

          <button
            onClick={() => setActiveProvider('onedrive')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-t-xl text-sm font-semibold transition-all border-b-2 ${
              activeProvider === 'onedrive'
                ? 'bg-white text-sky-600 border-sky-600 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800 border-transparent'
            }`}
          >
            <svg className="w-4 h-4 text-sky-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
            </svg>
            Microsoft OneDrive
            {accounts.some(a => a.provider === 'onedrive' && a.is_connected) && (
              <span className="w-2 h-2 rounded-full bg-sky-500"></span>
            )}
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          {!currentAccount ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-zinc-100 flex items-center justify-center text-zinc-400">
                <Cloud size={32} />
              </div>
              <div className="max-w-md">
                <h4 className="text-base font-bold text-zinc-900">
                  Connect {activeProvider === 'google_drive' ? 'Google Drive' : activeProvider === 'dropbox' ? 'Dropbox' : 'Microsoft OneDrive'}
                </h4>
                <p className="text-sm text-zinc-500 mt-1">
                  Authenticate your account to browse and import photos, PDFs, and documents directly into any WP ToolHub utility without downloading to your computer.
                </p>
              </div>
              <button
                onClick={handleConnectProvider}
                disabled={connecting}
                className="mt-2 px-6 py-3 bg-zinc-900 text-white rounded-2xl hover:bg-zinc-800 font-bold text-sm flex items-center gap-2 shadow-lg transition-all"
              >
                {connecting ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                Authenticate & Connect {activeProvider === 'google_drive' ? 'Google Drive' : activeProvider === 'dropbox' ? 'Dropbox' : 'OneDrive'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Account Quick Status Bar */}
              <div className="flex items-center justify-between p-3.5 bg-zinc-50 rounded-2xl border border-zinc-200/80 text-xs text-zinc-600">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span className="font-semibold text-zinc-900">{currentAccount.account_name}</span>
                  <span className="text-zinc-400">({currentAccount.account_email})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span>Quota: <strong>{currentAccount.quota_used_gb} GB</strong> of {currentAccount.quota_total_gb} GB</span>
                  <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Active Sync
                  </span>
                </div>
              </div>

              {/* Files Grid */}
              {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3 text-zinc-400">
                  <Loader2 className="animate-spin text-emerald-600" size={32} />
                  <p className="text-sm">Fetching cloud files...</p>
                </div>
              ) : files.length === 0 ? (
                <div className="py-16 text-center text-zinc-500">
                  <Folder className="mx-auto text-zinc-300 mb-2" size={36} />
                  <p className="font-medium">No files found matching filter</p>
                  <p className="text-xs text-zinc-400 mt-1">Upload files to this cloud account or select another folder</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {files.map((file) => {
                    const isSelected = selectedFileIds.includes(file.id);
                    const isImage = file.mime_type.startsWith('image/');
                    const isPdf = file.mime_type === 'application/pdf';

                    return (
                      <div
                        key={file.id}
                        onClick={() => toggleSelect(file.id)}
                        className={`relative p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 group select-none ${
                          isSelected 
                            ? 'border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-600/20' 
                            : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/50'
                        }`}
                      >
                        {/* File Thumbnail or Icon */}
                        <div className="w-12 h-12 rounded-xl bg-zinc-100 flex-shrink-0 flex items-center justify-center overflow-hidden border border-zinc-200/60">
                          {isImage && file.file_data ? (
                            <img src={file.file_data} alt={file.name} className="w-full h-full object-cover" />
                          ) : isPdf ? (
                            <FileText className="text-red-500" size={24} />
                          ) : (
                            <File className="text-zinc-500" size={24} />
                          )}
                        </div>

                        {/* File Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-zinc-900 truncate">{file.name}</p>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-400">
                            <span>{(file.size_bytes / 1024).toFixed(0)} KB</span>
                            <span>•</span>
                            <span className="truncate">{file.folder}</span>
                          </div>
                        </div>

                        {/* Checkbox indicator */}
                        <div className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-all ${
                          isSelected ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-zinc-300 group-hover:border-zinc-400 bg-white'
                        }`}>
                          {isSelected && <Check size={14} strokeWidth={3} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 border-t border-zinc-100 bg-zinc-50/50 flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            {selectedFileIds.length} {selectedFileIds.length === 1 ? 'file' : 'files'} selected
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-zinc-600 hover:text-zinc-900 font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={selectedFileIds.length === 0 || importing}
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-40 font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
            >
              {importing ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
              Import to Tool ({selectedFileIds.length})
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
