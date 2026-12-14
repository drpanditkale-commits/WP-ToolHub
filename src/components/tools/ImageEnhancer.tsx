import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { FileUpload } from '../FileUpload';
import { Sparkles, Download, Loader2, Wand2 } from 'lucide-react';

export const ImageEnhancer: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (files: File[]) => {
    const file = files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setImage(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const enhanceImage = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const base64Data = image.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType: 'image/png' } },
            { text: 'Enhance this image. Improve clarity, reduce noise, and sharpen details. Return the enhanced image.' }
          ]
        }
      });

      let found = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setEnhancedImage(`data:image/png;base64,${part.inlineData.data}`);
          found = true;
          break;
        }
      }

      if (!found) {
        throw new Error("AI did not return an image. It might have just described it.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to enhance image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {!image ? (
        <FileUpload 
          onFilesSelected={handleFileSelect} 
          accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }} 
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Original</p>
              <div className="aspect-square rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-50">
                <img src={image} alt="Original" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Enhanced</p>
              <div className="aspect-square rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-50 flex items-center justify-center relative">
                {enhancedImage ? (
                  <img src={enhancedImage} alt="Enhanced" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                ) : (
                  <div className="text-center p-6">
                    {loading ? (
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="animate-spin text-emerald-600" size={32} />
                        <p className="text-zinc-500">AI is processing your image...</p>
                      </div>
                    ) : (
                      <p className="text-zinc-400">Click enhance to see results</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => { setImage(null); setEnhancedImage(null); }}
              className="px-6 py-3 bg-zinc-100 text-zinc-600 rounded-xl hover:bg-zinc-200 transition-colors font-medium"
            >
              Upload New
            </button>
            {!enhancedImage ? (
              <button
                onClick={enhanceImage}
                disabled={loading}
                className="px-8 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-medium flex items-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : <Wand2 size={20} />}
                Enhance with AI
              </button>
            ) : (
              <a
                href={enhancedImage}
                download="enhanced-image.png"
                className="px-8 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all font-medium flex items-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                <Download size={20} />
                Download Enhanced
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
