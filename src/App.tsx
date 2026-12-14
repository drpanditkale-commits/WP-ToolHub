import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Grid, 
  List, 
  ChevronRight, 
  ArrowLeft, 
  ExternalLink, 
  Code2, 
  X, 
  Zap, 
  Copy, 
  Layers, 
  Cloud, 
  User as UserIcon, 
  History, 
  Settings, 
  Check, 
  LogOut,
  FolderOpen,
  Sparkles
} from 'lucide-react';
import { TOOLS, Tool, ToolCategory } from './constants';
import { cn } from './lib/utils';
import { useAuth } from './context/AuthContext';
import { AuthModal } from './components/auth/AuthModal';
import { UserProfile } from './components/UserProfile';
import { BulkStudio, BulkToolType } from './components/BulkStudio';
import { CloudStoragePickerModal } from './components/cloud/CloudStoragePickerModal';

// Tool Components
import { ImageEnhancer } from './components/tools/ImageEnhancer';
import { ImageResize } from './components/tools/ImageResize';
import { ImageConvert } from './components/tools/ImageConvert';
import { TextCase } from './components/tools/TextCase';
import { TextCount } from './components/tools/TextCount';
import { DevJson } from './components/tools/DevJson';
import { UnitConverter } from './components/tools/UnitConverter';
import { ImageToPdf } from './components/tools/ImageToPdf';
import { MathBmi } from './components/tools/MathBmi';
import { DevPassword } from './components/tools/DevPassword';
import { TextLorem } from './components/tools/TextLorem';
import { ImageFilter } from './components/tools/ImageFilter';
import { TextCodec } from './components/tools/TextCodec';
import { DevUuid } from './components/tools/DevUuid';
import { MathPercent } from './components/tools/MathPercent';
import { DevMinify } from './components/tools/DevMinify';
import { ImageRotate } from './components/tools/ImageRotate';
import { ImageCompress } from './components/tools/ImageCompress';
import { TextClean } from './components/tools/TextClean';
import { TextMarkdown } from './components/tools/TextMarkdown';
import { MathLoan } from './components/tools/MathLoan';
import { DevSql } from './components/tools/DevSql';
import { ImageCrop } from './components/tools/ImageCrop';
import { TextTransform } from './components/tools/TextTransform';
import { MathAge } from './components/tools/MathAge';
import { PdfTools } from './components/tools/PdfTools';
import { PdfMerge } from './components/tools/PdfMerge';
import { TextDiff } from './components/tools/TextDiff';
import { PdfToImage } from './components/tools/PdfToImage';
import { ImageWatermark } from './components/tools/ImageWatermark';
import { PdfSecurity } from './components/tools/PdfSecurity';

const CATEGORIES: ToolCategory[] = ['Image', 'PDF', 'Text', 'Developer', 'Unit', 'Math', 'Security'];

type AppView = 'tools' | 'bulk' | 'cloud' | 'profile';

export default function App() {
  const { user, logout } = useAuth();

  const [currentView, setCurrentView] = useState<AppView>('tools');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
  const [activeTool, setActiveTool] = useState<Tool | null>(null);
  const [bulkInitialTool, setBulkInitialTool] = useState<BulkToolType>('resize');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showEmbed, setShowEmbed] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [cloudPickerOpen, setCloudPickerOpen] = useState(false);

  const filteredTools = TOOLS.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const openInBulkStudio = (toolKey: BulkToolType) => {
    setBulkInitialTool(toolKey);
    setActiveTool(null);
    setCurrentView('bulk');
  };

  const renderTool = () => {
    if (!activeTool) return null;

    switch (activeTool.component) {
      case 'ImageEnhancer': return <ImageEnhancer />;
      case 'ImageResize': return <ImageResize />;
      case 'ImageConvert': return <ImageConvert />;
      case 'TextCase': return <TextCase />;
      case 'TextCount': return <TextCount />;
      case 'DevJson': return <DevJson />;
      case 'UnitConverter': return <UnitConverter toolId={activeTool.id} />;
      case 'ImageToPdf': return <ImageToPdf />;
      case 'MathBmi': return <MathBmi />;
      case 'DevPassword': return <DevPassword />;
      case 'TextLorem': return <TextLorem />;
      case 'ImageFilter': return <ImageFilter />;
      case 'TextBase64': return <TextCodec mode="base64" />;
      case 'TextUrl': return <TextCodec mode="url" />;
      case 'DevUuid': return <DevUuid />;
      case 'MathPercent': return <MathPercent />;
      case 'DevMinify': return <DevMinify />;
      case 'ImageRotate': return <ImageRotate />;
      case 'ImageCompress': return <ImageCompress />;
      case 'TextClean': return <TextClean />;
      case 'TextMarkdown': return <TextMarkdown />;
      case 'MathLoan': return <MathLoan />;
      case 'DevSql': return <DevSql />;
      case 'ImageCrop': return <ImageCrop />;
      case 'TextReverse': return <TextTransform mode="reverse" />;
      case 'TextReplace': return <TextTransform mode="replace" />;
      case 'MathAge': return <MathAge />;
      case 'PdfSplit': return <PdfTools mode="split" />;
      case 'PdfRotate': return <PdfTools mode="rotate" />;
      case 'PdfMerge': return <PdfMerge />;
      case 'TextDiff': return <TextDiff />;
      case 'PdfToImage': return <PdfToImage />;
      case 'ImageWatermark': return <ImageWatermark />;
      case 'PdfProtect': return <PdfSecurity mode="protect" />;
      case 'PdfUnlock': return <PdfSecurity mode="unlock" />;
      case 'PdfCompress': return <div className="p-20 text-center text-zinc-500 font-medium">PDF Compression is coming in the next update!</div>;
      case 'ImageResolution': return <ImageResize />;
      default:
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
              <activeTool.icon className="text-zinc-400" size={32} />
            </div>
            <h3 className="text-xl font-semibold text-zinc-900">{activeTool.name}</h3>
            <p className="text-zinc-500 mt-2">This tool is coming soon in the next update!</p>
            <button 
              onClick={() => setActiveTool(null)}
              className="mt-6 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans">
      
      {/* Top Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-2.5 cursor-pointer" 
            onClick={() => { setActiveTool(null); setCurrentView('tools'); setSelectedCategory('All'); }}
          >
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
              <Zap size={20} fill="currentColor" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-zinc-900">WP ToolHub</h1>
                <span className="hidden sm:inline-block px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                  WordPress Ready
                </span>
              </div>
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-zinc-100/80 p-1 rounded-2xl border border-zinc-200/60">
            <button
              onClick={() => { setCurrentView('tools'); setActiveTool(null); }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                currentView === 'tools' && !activeTool
                  ? 'bg-white text-emerald-600 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Tools Hub (50+)
            </button>

            <button
              onClick={() => { setCurrentView('bulk'); setActiveTool(null); }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentView === 'bulk'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Layers size={13} />
              Bulk Studio
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                currentView === 'bulk' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-700'
              }`}>
                Batch
              </span>
            </button>

            <button
              onClick={() => { setCurrentView('cloud'); setActiveTool(null); }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentView === 'cloud'
                  ? 'bg-white text-emerald-600 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Cloud size={13} />
              Cloud Storage
            </button>

            <button
              onClick={() => { setCurrentView('profile'); setActiveTool(null); }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentView === 'profile'
                  ? 'bg-white text-emerald-600 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <History size={13} />
              Activity & Profile
            </button>
          </nav>

          {/* User Account & Actions */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowEmbed(true)}
              className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 bg-zinc-100 text-zinc-700 text-xs font-bold rounded-xl hover:bg-zinc-200 transition-all"
            >
              <Code2 size={15} />
              Embed Code
            </button>

            {/* User Profile Avatar / Sign In */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pr-3 bg-zinc-50 border border-zinc-200 rounded-2xl hover:border-emerald-400 transition-all text-left"
                >
                  <div className="w-8 h-8 rounded-xl overflow-hidden bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs border border-emerald-300">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.name.charAt(0)
                    )}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-xs font-bold text-zinc-800 leading-none truncate max-w-[100px]">{user.name}</p>
                    <p className="text-[10px] text-zinc-400 leading-none mt-1">WordPress VIP</p>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-zinc-200 shadow-xl py-2 z-50 animate-in fade-in">
                    <div className="px-4 py-2 border-b border-zinc-100">
                      <p className="text-xs font-bold text-zinc-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                    </div>

                    <button
                      onClick={() => { setCurrentView('profile'); setUserDropdownOpen(false); }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 flex items-center gap-2"
                    >
                      <UserIcon size={14} /> My Profile & Settings
                    </button>

                    <button
                      onClick={() => { setCurrentView('profile'); setUserDropdownOpen(false); }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 flex items-center gap-2"
                    >
                      <History size={14} /> Past Activity Log
                    </button>

                    <button
                      onClick={() => { setCurrentView('cloud'); setUserDropdownOpen(false); }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 flex items-center gap-2"
                    >
                      <Cloud size={14} /> Connected Clouds
                    </button>

                    <button
                      onClick={() => { setCurrentView('bulk'); setUserDropdownOpen(false); }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 flex items-center gap-2"
                    >
                      <Layers size={14} /> Bulk Processing Studio
                    </button>

                    <div className="border-t border-zinc-100 my-1"></div>

                    <button
                      onClick={() => { logout(); setUserDropdownOpen(false); }}
                      className="w-full px-4 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all"
              >
                <UserIcon size={14} /> Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Router */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* VIEW 1: DEDICATED BULK STUDIO */}
        {currentView === 'bulk' && (
          <BulkStudio initialTool={bulkInitialTool} />
        )}

        {/* VIEW 2: DEDICATED USER PROFILE & ACTIVITY */}
        {currentView === 'profile' && (
          <UserProfile onBackToTools={() => setCurrentView('tools')} />
        )}

        {/* VIEW 3: CLOUD STORAGE MANAGEMENT */}
        {currentView === 'cloud' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-zinc-900 text-white rounded-3xl p-8 md:p-10 shadow-xl">
              <span className="px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold rounded-full uppercase tracking-wider">
                Cloud Sync Center
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight mt-3">
                Cloud Storage Integration
              </h2>
              <p className="text-zinc-300 text-sm mt-2 max-w-2xl leading-relaxed">
                Seamlessly import files directly from Google Drive, Dropbox, and Microsoft OneDrive into any of our 50+ tools, and auto-export converted batches back to your cloud without downloading to your local device.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => setCloudPickerOpen(true)}
                  className="px-6 py-3 bg-white text-zinc-900 rounded-2xl font-bold text-xs hover:bg-zinc-100 transition-all flex items-center gap-2 shadow-lg"
                >
                  <FolderOpen size={16} /> Open Cloud File Browser
                </button>
                <button
                  onClick={() => setCurrentView('bulk')}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl font-bold text-xs transition-all flex items-center gap-2"
                >
                  <Layers size={16} /> Bulk Process Cloud Files
                </button>
              </div>
            </div>

            {/* Profile's cloud component */}
            <UserProfile onBackToTools={() => setCurrentView('tools')} />
          </div>
        )}

        {/* VIEW 4: TOOLS HUB & INDIVIDUAL TOOL VIEW */}
        {currentView === 'tools' && (
          <AnimatePresence mode="wait">
            {!activeTool ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Hero Banner */}
                <div className="text-center space-y-4 py-6 md:py-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold">
                    <Sparkles size={14} className="text-emerald-600" />
                    Now with Cloud Storage & Bulk Processing Support
                  </div>
                  <h2 className="text-4xl md:text-5xl font-extrabold text-zinc-900 tracking-tight">
                    All-in-One <span className="text-emerald-600">WordPress Toolkit</span>
                  </h2>
                  <p className="text-base md:text-lg text-zinc-500 max-w-2xl mx-auto">
                    50+ high-performance tools for image optimization, PDF management, text utilities, and code formatting. Fast, secure, and ready to embed.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      onClick={() => setCurrentView('bulk')}
                      className="px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold text-xs hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                    >
                      <Layers size={16} /> Launch Bulk Processing Studio
                    </button>
                    <button
                      onClick={() => setCloudPickerOpen(true)}
                      className="px-6 py-3 bg-white border border-zinc-200 text-zinc-700 rounded-2xl font-bold text-xs hover:bg-zinc-50 transition-all flex items-center gap-2 shadow-2xs"
                    >
                      <Cloud size={16} /> Import from Cloud
                    </button>
                  </div>
                </div>

                {/* Search & Category Filter Bar */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-3xl shadow-sm border border-zinc-200">
                  <div className="relative w-full md:max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input
                      type="text"
                      placeholder="Search 50+ tools (e.g. resize, pdf, convert)..."
                      className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm font-medium"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
                    <button
                      onClick={() => setSelectedCategory('All')}
                      className={cn(
                        "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all",
                        selectedCategory === 'All' 
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20" 
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                      )}
                    >
                      All Tools ({TOOLS.length})
                    </button>
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={cn(
                          "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all",
                          selectedCategory === cat 
                            ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20" 
                            : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="hidden lg:flex items-center bg-zinc-100 p-1 rounded-xl">
                    <button 
                      onClick={() => setViewMode('grid')}
                      className={cn("p-1.5 rounded-lg transition-all", viewMode === 'grid' ? "bg-white shadow-xs text-emerald-600" : "text-zinc-400")}
                    >
                      <Grid size={18} />
                    </button>
                    <button 
                      onClick={() => setViewMode('list')}
                      className={cn("p-1.5 rounded-lg transition-all", viewMode === 'list' ? "bg-white shadow-xs text-emerald-600" : "text-zinc-400")}
                    >
                      <List size={18} />
                    </button>
                  </div>
                </div>

                {/* Tools Grid */}
                <div className={cn(
                  "grid gap-4",
                  viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
                )}>
                  {filteredTools.map((tool) => (
                    <motion.div
                      key={tool.id}
                      layout
                      whileHover={{ y: -4 }}
                      onClick={() => setActiveTool(tool)}
                      className={cn(
                        "group cursor-pointer bg-white border border-zinc-200 rounded-3xl p-5 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-500/5 transition-all relative overflow-hidden",
                        viewMode === 'list' && "flex items-center gap-4 py-4"
                      )}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors mb-4",
                        "bg-zinc-50 text-zinc-600 group-hover:bg-emerald-50 group-hover:text-emerald-600",
                        viewMode === 'list' && "mb-0 shrink-0"
                      )}>
                        <tool.icon size={22} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-bold text-zinc-900 group-hover:text-emerald-600 transition-colors text-sm">
                            {tool.name}
                          </h3>
                          <ChevronRight size={16} className="text-zinc-300 group-hover:text-emerald-400 transition-all group-hover:translate-x-1" />
                        </div>
                        <p className="text-xs text-zinc-500 line-clamp-2">
                          {tool.description}
                        </p>
                      </div>

                      {/* Bulk badge indicator for tools that support batch processing */}
                      {['img-resize', 'img-convert', 'img-compress', 'img-watermark', 'pdf-merge', 'pdf-to-img', 'img-grayscale'].includes(tool.id) && (
                        <div className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 opacity-80">
                          Bulk Ready
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>

                {filteredTools.length === 0 && (
                  <div className="text-center py-20 bg-white rounded-3xl border border-zinc-200">
                    <div className="bg-zinc-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="text-zinc-400" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-zinc-900">No tools found</h3>
                    <p className="text-xs text-zinc-500 mt-1">Try searching for something else or change the category filter.</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="tool-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Active Tool Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setActiveTool(null)}
                      className="p-2.5 hover:bg-zinc-100 rounded-2xl text-zinc-500 transition-colors"
                      title="Back to all tools"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                      <activeTool.icon size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-zinc-900">{activeTool.name}</h2>
                      <p className="text-xs text-zinc-500 mt-0.5">{activeTool.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {/* Switch to Bulk Studio shortcut */}
                    {['Image', 'PDF', 'Text'].includes(activeTool.category) && (
                      <button
                        onClick={() => openInBulkStudio(
                          activeTool.id.includes('resize') ? 'resize' :
                          activeTool.id.includes('convert') ? 'convert' :
                          activeTool.id.includes('compress') ? 'compress' :
                          activeTool.id.includes('watermark') ? 'watermark' :
                          activeTool.id.includes('pdf-merge') ? 'pdf-merge' :
                          activeTool.id.includes('to-pdf') ? 'img-to-pdf' : 'resize'
                        )}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-all border border-emerald-200"
                      >
                        <Layers size={14} /> Open in Bulk Studio
                      </button>
                    )}

                    <button 
                      onClick={() => setCloudPickerOpen(true)}
                      className="flex items-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-xs font-bold transition-all"
                    >
                      <Cloud size={14} /> Cloud Import
                    </button>
                  </div>
                </div>

                {/* Active Tool Body */}
                <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm min-h-[500px] overflow-hidden">
                  {renderTool()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}

      </main>

      {/* WordPress Embed Modal */}
      <AnimatePresence>
        {showEmbed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowEmbed(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl space-y-6"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-zinc-900">Embed in WordPress</h3>
                  <p className="text-xs text-zinc-500 mt-1">Add this entire toolkit directly to your WordPress website</p>
                </div>
                <button onClick={() => setShowEmbed(false)} className="p-2 hover:bg-zinc-100 rounded-xl text-zinc-400">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase">WordPress Iframe Code</label>
                <div className="relative">
                  <pre className="bg-zinc-900 text-emerald-400 p-4 rounded-2xl text-xs overflow-x-auto font-mono leading-relaxed">
{`<iframe 
  src="${window.location.origin}" 
  width="100%" 
  height="900px" 
  style="border:none; border-radius:16px; overflow:hidden;"
  title="WP ToolHub"
  allow="clipboard-write; camera; microphone"
></iframe>`}
                  </pre>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(`<iframe src="${window.location.origin}" width="100%" height="900px" style="border:none; border-radius:16px; overflow:hidden;" title="WP ToolHub" allow="clipboard-write; camera; microphone"></iframe>`);
                      alert('Copied iframe embed code to clipboard!');
                    }}
                    className="absolute top-3 right-3 p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-emerald-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <Zap size={14} className="text-emerald-600" />
                  Quick WordPress Instructions:
                </p>
                <ol className="list-decimal pl-5 space-y-1 text-emerald-800">
                  <li>In your WordPress Admin, open or create any Page or Post.</li>
                  <li>Click <strong>+ Add Block</strong> and choose <strong>Custom HTML</strong>.</li>
                  <li>Paste the copied iframe snippet and click <strong>Publish</strong>.</li>
                </ol>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Cloud Storage Picker Modal */}
      <CloudStoragePickerModal
        isOpen={cloudPickerOpen}
        onClose={() => setCloudPickerOpen(false)}
        onFilesSelected={(files) => {
          alert(`Imported ${files.length} file(s) from cloud! Opening in Bulk Studio...`);
          setCloudPickerOpen(false);
          setCurrentView('bulk');
        }}
        multiple
        title="Browse & Import Cloud Files"
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-200 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <Zap size={18} fill="currentColor" />
                </div>
                <h1 className="text-lg font-bold tracking-tight text-zinc-900">WP ToolHub</h1>
              </div>
              <p className="text-zinc-500 text-xs max-w-sm leading-relaxed">
                The ultimate cloud-integrated toolkit for WordPress developers, agency designers, and content publishers. Fast, privacy-friendly, and multi-file enabled.
              </p>
              <div className="flex items-center gap-3 text-xs text-zinc-400">
                <span>Google Drive Connected</span> • <span>Dropbox Sync</span> • <span>OneDrive Ready</span>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-zinc-900 text-xs uppercase tracking-wider mb-3">Tool Suites</h4>
              <ul className="space-y-2 text-xs text-zinc-500 font-medium">
                <li><button onClick={() => { setCurrentView('tools'); setSelectedCategory('Image'); }} className="hover:text-emerald-600">Image Manipulation</button></li>
                <li><button onClick={() => { setCurrentView('tools'); setSelectedCategory('PDF'); }} className="hover:text-emerald-600">PDF Suite & Merger</button></li>
                <li><button onClick={() => { setCurrentView('tools'); setSelectedCategory('Text'); }} className="hover:text-emerald-600">Text & Markdown Tools</button></li>
                <li><button onClick={() => { setCurrentView('tools'); setSelectedCategory('Developer'); }} className="hover:text-emerald-600">Developer Minifiers & SQL</button></li>
                <li><button onClick={() => setCurrentView('bulk')} className="hover:text-emerald-600 text-emerald-600 font-bold">Bulk Processing Studio</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-zinc-900 text-xs uppercase tracking-wider mb-3">WordPress Integration</h4>
              <ul className="space-y-2 text-xs text-zinc-500 font-medium">
                <li><button onClick={() => setShowEmbed(true)} className="hover:text-emerald-600">Generate Embed Code</button></li>
                <li><button onClick={() => setCurrentView('cloud')} className="hover:text-emerald-600">Cloud Storage Setup</button></li>
                <li><button onClick={() => setCurrentView('profile')} className="hover:text-emerald-600">Activity History Log</button></li>
                <li><button onClick={() => setCurrentView('profile')} className="hover:text-emerald-600">API Secret Key</button></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-zinc-100 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-zinc-400">
            <p>© 2026 WP ToolHub. Production-ready for WordPress 6.x and higher.</p>
            <div className="flex items-center gap-4">
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md font-semibold">
                v2.2.0 Multi-Cloud & Bulk Edition
              </span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
