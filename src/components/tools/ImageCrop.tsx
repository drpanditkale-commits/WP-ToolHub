import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { FileUpload } from '../FileUpload';
import { Download, Crop as CropIcon, RotateCw, Maximize, Minimize } from 'lucide-react';

export const ImageCrop: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const onCropComplete = useCallback((_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileSelect = (files: File[]) => {
    const file = files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setImage(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image));
      image.addEventListener('error', (error) => reject(error));
      image.setAttribute('crossOrigin', 'anonymous');
      image.src = url;
    });

  const getCroppedImg = async () => {
    if (!image || !croppedAreaPixels) return;
    const img = await createImage(image);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;

    ctx.drawImage(
      img,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height
    );

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'cropped-image.png';
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {!image ? (
        <FileUpload 
          onFilesSelected={handleFileSelect} 
          accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }} 
        />
      ) : (
        <div className="space-y-6">
          <div className="relative h-[500px] w-full bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-200 shadow-inner">
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
            />
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white p-6 rounded-3xl border border-zinc-200">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="flex items-center gap-2 text-zinc-500">
                <Minimize size={18} />
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-32 h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <Maximize size={18} />
              </div>
            </div>

            <div className="flex gap-4 w-full md:w-auto">
              <button
                onClick={() => setImage(null)}
                className="flex-1 md:flex-none px-6 py-3 bg-zinc-100 text-zinc-600 rounded-2xl hover:bg-zinc-200 transition-colors font-bold"
              >
                Discard
              </button>
              <button
                onClick={getCroppedImg}
                className="flex-1 md:flex-none px-8 py-3 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                <CropIcon size={20} />
                Crop & Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
