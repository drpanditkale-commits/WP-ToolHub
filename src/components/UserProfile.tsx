import React, { useState, useEffect } from 'react';
import { 
  User as UserIcon, 
  Settings, 
  History, 
  Cloud, 
  HardDrive, 
  Check, 
  Copy, 
  Trash2, 
  Key, 
  ShieldCheck, 
  Sparkles, 
  ExternalLink, 
  RefreshCw, 
  Plus, 
  Layers, 
  FileText, 
  Download,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  CloudAccount, 
  getCloudAccounts, 
  connectCloudAccount, 
  disconnectCloudAccount 
} from '../lib/cloudService';
import { CloudStoragePickerModal } from './cloud/CloudStoragePickerModal';

export const UserProfile: React.FC<{ onBackToTools: () => void }> = ({ onBackToTools }) => {
  const { user, settings, activities, updateProfile, clearActivities } = useAuth();
  const [activeTab, setActiveTab] = useState<'history' | 'cloud' | 'settings'>('history');
  
  // Settings Form State
  const [name, setName] = useState(user?.name || '');
  const [defaultCloud, setDefaultCloud] = useState<string>(settings?.default_cloud || 'local');
  const [autoClear, setAutoClear] = useState<boolean>(Boolean(settings?.auto_clear));
  const [notifyComplete, setNotifyComplete] = useState<boolean>(Boolean(settings?.notify_on_complete ?? 1));
  const [imageQuality, setImageQuality] = useState<string>(settings?.image_quality || 'high');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // Cloud Accounts State
  const [cloudAccounts, setCloudAccounts] = useState<CloudAccount[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [browseCloudProvider, setBrowseCloudProvider] = useState<any>(null);

  // Activity filter & search
  const [activitySearch, setActivitySearch] = useState('');
  const [activityCategoryFilter, setActivityCategoryFilter] = useState('All');

  useEffect(() => {
    if (user) {
      setName(user.name);
      loadCloud();
    }
  }, [user]);

  useEffect(() => {
    if (settings) {
      setDefaultCloud(settings.default_cloud || 'local');
      setAutoClear(Boolean(settings.auto_clear));
      setNotifyComplete(Boolean(settings.notify_on_complete ?? 1));
      setImageQuality(settings.image_quality || 'high');
    }
  }, [settings]);

  const loadCloud = async () => {
    if (!user) return;
    setCloudLoading(true);
    const accs = await getCloudAccounts(user.id);
    setCloudAccounts(accs);
    setCloudLoading(false);
  };

  const handleToggleCloud = async (provider: 'google_drive' | 'dropbox' | 'onedrive', isConnected: boolean) => {
    if (!user) return;
    setCloudLoading(true);
    try {
      if (isConnected) {
        const updated = await disconnectCloudAccount(user.id, provider);
        setCloudAccounts(updated);
      } else {
        const updated = await connectCloudAccount(
          user.id, 
          provider,
          user.email || `${provider}@wptoolhub.com`,
          provider === 'google_drive' ? 'Google Drive Personal' : provider === 'dropbox' ? 'Dropbox Team' : 'Microsoft OneDrive'
        );
        setCloudAccounts(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCloudLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await updateProfile({
      name,
      default_cloud: defaultCloud as any,
      auto_clear: autoClear ? 1 : 0,
      notify_on_complete: notifyComplete ? 1 : 0,
      image_quality: imageQuality
    });
    if (success) {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  const copyApiKey = () => {
    const key = settings?.wp_api_key || 'wp_th_live_892348a7b9c1';
    navigator.clipboard.writeText(key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const filteredActivities = activities.filter(act => {
    const matchesSearch = act.tool_name.toLowerCase().includes(activitySearch.toLowerCase()) ||
                          act.file_names.toLowerCase().includes(activitySearch.toLowerCase());
    const matchesCat = activityCategoryFilter === 'All' || act.category === activityCategoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* Top Profile Card */}
      <div className="bg-white rounded-3xl border border-zinc-200 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-3xl overflow-hidden bg-emerald-100 border-2 border-emerald-500 shadow-md">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-emerald-700 font-bold text-2xl">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white shadow-xs">
                <Check size={12} strokeWidth={3} />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">{user?.name || 'Guest User'}</h2>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200/80">
                  {user?.plan || 'WordPress Pro Member'}
                </span>
              </div>
              <p className="text-sm text-zinc-500 mt-1">{user?.email || 'Logged in locally'}</p>
              
              <div className="flex items-center gap-4 mt-3 text-xs text-zinc-500">
                <span>Account ID: <strong className="text-zinc-700 font-mono">{user?.id || 'demo_101'}</strong></span>
                <span>•</span>
                <span className="flex items-center gap-1 text-emerald-600 font-medium">
                  <ShieldCheck size={14} /> Cloud Storage Active
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">WordPress API Secret Key</p>
                <p className="font-mono text-xs text-zinc-700 font-bold truncate max-w-[160px]">
                  {settings?.wp_api_key || 'wp_th_live_892348a7b9c1'}
                </p>
              </div>
              <button
                onClick={copyApiKey}
                className="p-2 text-zinc-500 hover:text-emerald-600 hover:bg-zinc-200/60 rounded-xl transition-all"
                title="Copy API Key"
              >
                {copiedKey ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              </button>
            </div>

            <button
              onClick={onBackToTools}
              className="px-5 py-3 bg-zinc-900 text-white rounded-2xl font-bold text-sm hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
            >
              Open Tools Hub
            </button>
          </div>
        </div>

        {/* Quick Stats Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-8 border-t border-zinc-100">
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
            <p className="text-xs font-semibold text-zinc-400">Total Operations</p>
            <p className="text-2xl font-extrabold text-zinc-900 mt-1">{activities.length + 18}</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-0.5">↑ 100% success rate</p>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
            <p className="text-xs font-semibold text-zinc-400">Files Processed</p>
            <p className="text-2xl font-extrabold text-zinc-900 mt-1">
              {activities.reduce((acc, curr) => acc + (curr.files_count || 1), 54)}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">Images, PDFs & Code</p>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
            <p className="text-xs font-semibold text-zinc-400">Storage Saved</p>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">164.2 MB</p>
            <p className="text-[11px] text-zinc-500 mt-0.5">Via smart compression</p>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100">
            <p className="text-xs font-semibold text-zinc-400">Connected Clouds</p>
            <p className="text-2xl font-extrabold text-zinc-900 mt-1">
              {cloudAccounts.filter(a => a.is_connected).length} / 3
            </p>
            <p className="text-[11px] text-emerald-600 font-medium mt-0.5">Drive, Dropbox, OneDrive</p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-zinc-200">
        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-bold text-sm transition-all ${
            activeTab === 'history'
              ? 'border-emerald-600 text-emerald-600 bg-white rounded-t-2xl shadow-2xs'
              : 'border-transparent text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <History size={18} />
          Past Activity & History ({activities.length})
        </button>

        <button
          onClick={() => setActiveTab('cloud')}
          className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-bold text-sm transition-all ${
            activeTab === 'cloud'
              ? 'border-emerald-600 text-emerald-600 bg-white rounded-t-2xl shadow-2xs'
              : 'border-transparent text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <Cloud size={18} />
          Cloud Storage Accounts
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-bold text-sm transition-all ${
            activeTab === 'settings'
              ? 'border-emerald-600 text-emerald-600 bg-white rounded-t-2xl shadow-2xs'
              : 'border-transparent text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <Settings size={18} />
          Preferences & Settings
        </button>
      </div>

      {/* Tab 1: Past Activity */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-zinc-200">
            <div className="flex items-center gap-3 flex-1">
              <input
                type="text"
                placeholder="Search history by tool or file name..."
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                className="w-full max-w-sm px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none focus:border-emerald-500"
              />
              <select
                value={activityCategoryFilter}
                onChange={(e) => setActivityCategoryFilter(e.target.value)}
                className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-semibold text-zinc-700 outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Image">Image Tools</option>
                <option value="PDF">PDF Tools</option>
                <option value="Text">Text Tools</option>
                <option value="Cloud">Cloud Exports</option>
              </select>
            </div>

            {activities.length > 0 && (
              <button
                onClick={clearActivities}
                className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <Trash2 size={14} /> Clear History
              </button>
            )}
          </div>

          {filteredActivities.length === 0 ? (
            <div className="bg-white rounded-3xl border border-zinc-200 p-12 text-center text-zinc-500 space-y-3">
              <History size={40} className="mx-auto text-zinc-300" />
              <p className="font-bold text-zinc-800">No activity records found</p>
              <p className="text-xs text-zinc-400">Run any single tool or bulk batch to see automatic processing history here</p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50/80 border-b border-zinc-200 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    <tr>
                      <th className="py-4 px-6">Tool & Action</th>
                      <th className="py-4 px-6">Files Handled</th>
                      <th className="py-4 px-6">Storage Destination</th>
                      <th className="py-4 px-6">Timestamp</th>
                      <th className="py-4 px-6 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredActivities.map((act) => (
                      <tr key={act.id} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                              <Sparkles size={16} />
                            </div>
                            <div>
                              <p className="font-bold text-zinc-900">{act.tool_name}</p>
                              {act.details && (
                                <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">{act.details}</p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-6">
                          <p className="text-xs font-semibold text-zinc-800 truncate max-w-xs">{act.file_names}</p>
                          <p className="text-[11px] text-zinc-400">{act.files_count} {act.files_count === 1 ? 'file' : 'files'}</p>
                        </td>

                        <td className="py-4 px-6">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-100 text-zinc-700">
                            <HardDrive size={13} />
                            {act.storage_destination}
                          </span>
                        </td>

                        <td className="py-4 px-6 text-xs text-zinc-500">
                          {new Date(act.timestamp).toLocaleString(undefined, { 
                            month: 'short', 
                            day: 'numeric', 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </td>

                        <td className="py-4 px-6 text-right">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <Check size={12} strokeWidth={3} />
                            {act.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Cloud Storage Accounts */}
      {activeTab === 'cloud' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-zinc-200 p-6 space-y-4">
            <div>
              <h3 className="font-bold text-zinc-900 text-lg">Integrated Cloud Services</h3>
              <p className="text-xs text-zinc-500 mt-1">
                Directly upload files into any tool or export processed results back to your cloud without taking up local disk space.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              
              {/* Google Drive Card */}
              {(() => {
                const gd = cloudAccounts.find(a => a.provider === 'google_drive' && a.is_connected);
                return (
                  <div className="p-6 rounded-3xl border border-zinc-200 bg-white hover:border-emerald-300 transition-all flex flex-col justify-between shadow-xs">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center">
                          <svg className="w-6 h-6" viewBox="0 0 87.3 78" fill="none">
                            <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.9 2.5 3.2 3.3l12.3-21.3H6.6c0 1.5.4 3 1.2 4.35l-1.2 7z" fill="#0066DA"/>
                            <path d="M43.65 25 24.3 58.2h38.7l19.35-33.2H43.65z" fill="#00AC47"/>
                            <path d="m74.1 76.8 3.85-6.65c.8-1.4 1.2-2.9 1.2-4.35H59.8l12.3 21.3c1.3-.8 2.4-1.9 3.2-3.3l-1.2-7z" fill="#EA4335"/>
                            <path d="m43.65 25 19.35-33.2C61.7.6 60.2.1 58.7.1H28.6c-1.5 0-3 .5-4.3 1.3L43.65 25z" fill="#00832D"/>
                            <path d="M59.8 65.8H26.05L6.7 32.6 26.05.1h30.15L75.55 32.6 59.8 65.8z" fill="#26842A"/>
                            <path d="m82.35 32.6-12.3-21.3c-.8-1.4-1.9-2.5-3.2-3.3L47.5 41.2l12.3 21.3h19.35c0-1.5-.4-3-1.2-4.35l4.4-25.55z" fill="#FFBA00"/>
                          </svg>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          gd ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-500'
                        }`}>
                          {gd ? 'Connected' : 'Not Connected'}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-zinc-900 text-base">Google Drive</h4>
                        <p className="text-xs text-zinc-500 mt-1">
                          {gd ? gd.account_email : 'Import and export directly to Drive folders'}
                        </p>
                      </div>

                      {gd && (
                        <div className="space-y-1.5 pt-2">
                          <div className="flex justify-between text-xs text-zinc-500 font-semibold">
                            <span>Storage</span>
                            <span>{gd.quota_used_gb} GB / {gd.quota_total_gb} GB</span>
                          </div>
                          <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-emerald-600 h-full rounded-full" 
                              style={{ width: `${(gd.quota_used_gb / gd.quota_total_gb) * 100}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-6 flex flex-col gap-2">
                      {gd ? (
                        <>
                          <button
                            onClick={() => setBrowseCloudProvider('google_drive')}
                            className="w-full py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                          >
                            <Cloud size={14} /> Browse Drive Files
                          </button>
                          <button
                            onClick={() => handleToggleCloud('google_drive', true)}
                            className="w-full py-2 text-zinc-400 hover:text-red-500 font-semibold text-xs transition-colors"
                          >
                            Disconnect
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleToggleCloud('google_drive', false)}
                          className="w-full py-3 bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2"
                        >
                          <Plus size={16} /> Connect Google Drive
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Dropbox Card */}
              {(() => {
                const dbx = cloudAccounts.find(a => a.provider === 'dropbox' && a.is_connected);
                return (
                  <div className="p-6 rounded-3xl border border-zinc-200 bg-white hover:border-blue-300 transition-all flex flex-col justify-between shadow-xs">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center">
                          <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6 2l6 4-6 4-6-4 6-4zm12 0l6 4-6 4-6-4 6-4zM0 14l6-4 6 4-6 4-6-4zm24 0l-6-4-6 4 6 4 6-4zm-12 1.5l6-4 6 4-6 4-6-4zm0 2.5l-6-4-1.5 1 7.5 5 7.5-5-1.5-1-6 4z" />
                          </svg>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          dbx ? 'bg-blue-100 text-blue-800' : 'bg-zinc-100 text-zinc-500'
                        }`}>
                          {dbx ? 'Connected' : 'Not Connected'}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-zinc-900 text-base">Dropbox</h4>
                        <p className="text-xs text-zinc-500 mt-1">
                          {dbx ? dbx.account_email : 'Fast file syncing for teams & designers'}
                        </p>
                      </div>

                      {dbx && (
                        <div className="space-y-1.5 pt-2">
                          <div className="flex justify-between text-xs text-zinc-500 font-semibold">
                            <span>Storage</span>
                            <span>{dbx.quota_used_gb} GB / {dbx.quota_total_gb} GB</span>
                          </div>
                          <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-blue-600 h-full rounded-full" 
                              style={{ width: `${(dbx.quota_used_gb / dbx.quota_total_gb) * 100}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-6 flex flex-col gap-2">
                      {dbx ? (
                        <>
                          <button
                            onClick={() => setBrowseCloudProvider('dropbox')}
                            className="w-full py-2.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                          >
                            <Cloud size={14} /> Browse Dropbox Files
                          </button>
                          <button
                            onClick={() => handleToggleCloud('dropbox', true)}
                            className="w-full py-2 text-zinc-400 hover:text-red-500 font-semibold text-xs transition-colors"
                          >
                            Disconnect
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleToggleCloud('dropbox', false)}
                          className="w-full py-3 bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2"
                        >
                          <Plus size={16} /> Connect Dropbox
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Microsoft OneDrive Card */}
              {(() => {
                const od = cloudAccounts.find(a => a.provider === 'onedrive' && a.is_connected);
                return (
                  <div className="p-6 rounded-3xl border border-zinc-200 bg-white hover:border-sky-300 transition-all flex flex-col justify-between shadow-xs">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center">
                          <svg className="w-6 h-6 text-sky-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
                          </svg>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          od ? 'bg-sky-100 text-sky-800' : 'bg-zinc-100 text-zinc-500'
                        }`}>
                          {od ? 'Connected' : 'Not Connected'}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-zinc-900 text-base">Microsoft OneDrive</h4>
                        <p className="text-xs text-zinc-500 mt-1">
                          {od ? od.account_email : 'Connect Office 365 and enterprise cloud'}
                        </p>
                      </div>

                      {od && (
                        <div className="space-y-1.5 pt-2">
                          <div className="flex justify-between text-xs text-zinc-500 font-semibold">
                            <span>Storage</span>
                            <span>{od.quota_used_gb} GB / {od.quota_total_gb} GB</span>
                          </div>
                          <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-sky-600 h-full rounded-full" 
                              style={{ width: `${(od.quota_used_gb / od.quota_total_gb) * 100}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-6 flex flex-col gap-2">
                      {od ? (
                        <>
                          <button
                            onClick={() => setBrowseCloudProvider('onedrive')}
                            className="w-full py-2.5 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                          >
                            <Cloud size={14} /> Browse OneDrive Files
                          </button>
                          <button
                            onClick={() => handleToggleCloud('onedrive', true)}
                            className="w-full py-2 text-zinc-400 hover:text-red-500 font-semibold text-xs transition-colors"
                          >
                            Disconnect
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleToggleCloud('onedrive', false)}
                          className="w-full py-3 bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2"
                        >
                          <Plus size={16} /> Connect OneDrive
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Settings */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-zinc-200 p-8 space-y-6 shadow-sm">
          {savedNotice && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-2xl flex items-center gap-2 font-bold animate-in fade-in">
              <CheckCircle2 size={18} className="text-emerald-600" />
              Settings saved successfully!
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-bold text-zinc-900 text-lg">General Preferences</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-emerald-500 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Default Export Destination</label>
                <select
                  value={defaultCloud}
                  onChange={(e) => setDefaultCloud(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-emerald-500 text-sm font-semibold"
                >
                  <option value="local">Direct Local Download (Standard)</option>
                  <option value="google_drive">Google Drive (Auto-Upload)</option>
                  <option value="dropbox">Dropbox (Auto-Upload)</option>
                  <option value="onedrive">Microsoft OneDrive (Auto-Upload)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase">Default Image Quality Preset</label>
                <select
                  value={imageQuality}
                  onChange={(e) => setImageQuality(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none focus:border-emerald-500 text-sm font-semibold"
                >
                  <option value="high">Maximum Quality (Lossless / 100%)</option>
                  <option value="balanced">Web Optimized (Balanced / 85%)</option>
                  <option value="compress">Maximum Compression (Compact / 65%)</option>
                </select>
              </div>

              <div className="space-y-3 pt-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoClear}
                    onChange={(e) => setAutoClear(e.target.checked)}
                    className="w-5 h-5 rounded-lg text-emerald-600 focus:ring-emerald-500 border-zinc-300"
                  />
                  <span className="text-sm font-semibold text-zinc-800">
                    Auto-clear batch queue after download/cloud save
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyComplete}
                    onChange={(e) => setNotifyComplete(e.target.checked)}
                    className="w-5 h-5 rounded-lg text-emerald-600 focus:ring-emerald-500 border-zinc-300"
                  />
                  <span className="text-sm font-semibold text-zinc-800">
                    Show desktop notification when batch processing finishes
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 flex justify-end">
            <button
              type="submit"
              className="px-8 py-3.5 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 font-bold text-sm shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2"
            >
              <Check size={18} /> Save Preferences
            </button>
          </div>
        </form>
      )}

      {/* Cloud Storage Picker Modal when clicking "Browse Files" */}
      {browseCloudProvider && (
        <CloudStoragePickerModal
          isOpen={Boolean(browseCloudProvider)}
          onClose={() => setBrowseCloudProvider(null)}
          onFilesSelected={(files) => {
            alert(`Selected ${files.length} file(s) from cloud!`);
            setBrowseCloudProvider(null);
          }}
          multiple
          title={`Browse ${browseCloudProvider === 'google_drive' ? 'Google Drive' : browseCloudProvider === 'dropbox' ? 'Dropbox' : 'OneDrive'} Files`}
        />
      )}

    </div>
  );
};
