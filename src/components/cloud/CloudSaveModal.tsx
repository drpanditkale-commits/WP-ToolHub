import React, { useState, useEffect } from 'react';
import { 
  Cloud, 
  Check, 
  Folder, 
  Download, 
  X, 
  Loader2, 
  CheckCircle2, 
  ExternalLink,
  UploadCloud,
  ChevronRight
} from 'lucide-react';
import { 
  CloudAccount, 
  getCloudAccounts, 
  saveFileToCloud, 
  connectCloudAccount 
} from '../../lib/cloudService';
import { useAuth } from '../../context/AuthContext';

interface CloudSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  fileData?: string; // Data URL, text, or base64
  fileBlob?: Blob;
  mimeType?: string;
  sizeBytes?: number;
  toolName?: string;
  onSaved?: (provider: string, cloudUrl: string) => void;
}

export const CloudSaveModal: React.FC<CloudSaveModalProps> = ({
  isOpen,
  onClose,
  fileName: initialFileName,
  fileData,
  fileBlob,
  mimeType = 'application/octet-stream',
  sizeBytes = 1024,
  toolName = 'Tool Export',
  onSaved
}) => {
  const { user, settings, logActivity } = useAuth();
  const userId = user?.id || 'user_demo_101';

  const [provider, setProvider] = useState<'google_drive' | 'dropbox' | 'onedrive'>(
    settings?.default_cloud !== 'local' ? (settings?.default_cloud as any) || 'google_drive' : 'google_drive'
  );
  const [fileName, setFileName] = useState(initialFileName);
  const [folder, setFolder] = useState('WP ToolHub Exports');
  const [accounts, setAccounts] = useState<CloudAccount[]>([]);
  const [saving, setSaving] = useState(false);
  const [successResult, setSuccessResult] = useState<{ url: string; providerName: string } | null>(null);

  useEffect(() => {
    setFileName(initialFileName);
  }, [initialFileName]);

  useEffect(() => {
    if (isOpen) {
      loadAccounts();
      setSuccessResult(null);
    }
  }, [isOpen, userId]);

  const loadAccounts = async () => {
    const accs = await getCloudAccounts(userId);
    setAccounts(accs);
  };

  const currentAccount = accounts.find(a => a.provider === provider && a.is_connected);

  const handleSave = async () => {
    setSaving(true);
    try {
      // If we only have fileBlob and no fileData, convert blob to base64 data url
      let dataPayload = fileData;
      if (!dataPayload && fileBlob) {
        dataPayload = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(fileBlob);
        });
      }

      const res = await saveFileToCloud({
        userId,
        provider,
        fileName,
        fileData: dataPayload,
        mimeType: mimeType || fileBlob?.type,
        sizeBytes: sizeBytes || fileBlob?.size,
        folder
      });

      const providerLabel = provider === 'google_drive' ? 'Google Drive' : provider === 'dropbox' ? 'Dropbox' : 'Microsoft OneDrive';
      setSuccessResult({ url: res.cloudUrl, providerName: providerLabel });

      await logActivity({
        toolId: 'cloud-export',
        toolName: `Saved to ${providerLabel}`,
        category: 'Cloud',
        filesCount: 1,
        fileNames: fileName,
        storageDestination: providerLabel,
        details: `Saved to folder: ${folder}`
      });

      if (onSaved) {
        onSaved(provider, res.cloudUrl);
      }
    } catch (err: any) {
      console.error(err);
      alert('Error saving to cloud storage: ' + (err.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleQuickConnect = async () => {
    try {
      const updated = await connectCloudAccount(userId, provider);
      setAccounts(updated);
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-zinc-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UploadCloud size={22} />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-lg">Save to Cloud Storage</h3>
              <p className="text-xs text-zinc-500">Export directly to your personal or work cloud</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {successResult ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 size={36} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-zinc-900">Successfully Uploaded!</h4>
                <p className="text-sm text-zinc-500 mt-1">
                  <strong>{fileName}</strong> has been saved directly to your <strong>{successResult.providerName}</strong> in folder <em>{folder}</em>.
                </p>
              </div>

              <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs text-zinc-600 flex items-center justify-between">
                <span className="truncate max-w-[280px] font-mono">{successResult.url}</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  Synced <Check size={14} />
                </span>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 bg-zinc-900 text-white rounded-2xl font-bold text-sm hover:bg-zinc-800 transition-all"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Choose Provider */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">Select Cloud Provider</label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setProvider('google_drive')}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                      provider === 'google_drive' 
                        ? 'border-emerald-600 bg-emerald-50/50 text-emerald-700 ring-2 ring-emerald-600/20' 
                        : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
                    }`}
                  >
                    <svg className="w-5 h-5" viewBox="0 0 87.3 78" fill="none">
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
                    onClick={() => setProvider('dropbox')}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                      provider === 'dropbox' 
                        ? 'border-blue-600 bg-blue-50/50 text-blue-700 ring-2 ring-blue-600/20' 
                        : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
                    }`}
                  >
                    <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 2l6 4-6 4-6-4 6-4zm12 0l6 4-6 4-6-4 6-4zM0 14l6-4 6 4-6 4-6-4zm24 0l-6-4-6 4 6 4 6-4zm-12 1.5l6-4 6 4-6 4-6-4zm0 2.5l-6-4-1.5 1 7.5 5 7.5-5-1.5-1-6 4z" />
                    </svg>
                    Dropbox
                  </button>

                  <button
                    type="button"
                    onClick={() => setProvider('onedrive')}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                      provider === 'onedrive' 
                        ? 'border-sky-600 bg-sky-50/50 text-sky-700 ring-2 ring-sky-600/20' 
                        : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700'
                    }`}
                  >
                    <svg className="w-5 h-5 text-sky-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
                    </svg>
                    OneDrive
                  </button>
                </div>
              </div>

              {!currentAccount && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between text-xs text-amber-800">
                  <span>This account is not yet connected</span>
                  <button 
                    onClick={handleQuickConnect}
                    className="font-bold underline hover:text-amber-900"
                  >
                    Connect now
                  </button>
                </div>
              )}

              {/* File Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Save File As</label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-emerald-500 text-sm font-medium"
                />
              </div>

              {/* Destination Folder */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Destination Folder</label>
                <select
                  value={folder}
                  onChange={(e) => setFolder(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-emerald-500 text-sm font-medium"
                >
                  <option value="WP ToolHub Exports">WP ToolHub Exports (Default)</option>
                  <option value="WordPress Media Uploads">WordPress Media Uploads</option>
                  <option value="Client Proofs">Client Proofs</option>
                  <option value="Archived Assets">Archived Assets</option>
                </select>
              </div>

              {/* Action Button */}
              <button
                onClick={handleSave}
                disabled={saving || !fileName.trim()}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 disabled:opacity-50 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all mt-4"
              >
                {saving ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Syncing to Cloud...
                  </>
                ) : (
                  <>
                    <Cloud size={18} />
                    Confirm & Save to {provider === 'google_drive' ? 'Google Drive' : provider === 'dropbox' ? 'Dropbox' : 'OneDrive'}
                  </>
                )}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
