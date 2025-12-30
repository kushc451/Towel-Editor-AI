import React, { useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { ImageUploadState } from '../types';

interface UploadZoneProps {
  label: string;
  subLabel: string;
  imageState: ImageUploadState;
  onImageChange: (state: ImageUploadState) => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ 
  label, 
  subLabel, 
  imageState, 
  onImageChange 
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Extract base64 data and mime type
        const matches = result.match(/^data:(.+);base64,(.+)$/);
        if (matches) {
            onImageChange({
                file,
                preview: result,
                mimeType: matches[1],
                base64Data: matches[2]
            });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageChange({
      file: null,
      preview: null,
      base64Data: null,
      mimeType: ''
    });
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="flex flex-col h-full">
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label}
      </label>
      <div 
        onClick={() => inputRef.current?.click()}
        className={`
          relative flex-1 min-h-[240px] border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer group
          flex flex-col items-center justify-center p-4 text-center overflow-hidden
          ${imageState.preview 
            ? 'border-indigo-200 bg-indigo-50/30' 
            : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
          }
        `}
      >
        <input 
          type="file" 
          ref={inputRef}
          className="hidden" 
          accept="image/*"
          onChange={handleFileChange}
        />

        {imageState.preview ? (
          <div className="relative w-full h-full flex items-center justify-center">
            <img 
              src={imageState.preview} 
              alt="Preview" 
              className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
            />
            <button 
              onClick={handleClear}
              className="absolute top-2 right-2 p-1.5 bg-white/90 text-gray-600 rounded-full shadow-md hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center text-gray-400 group-hover:text-indigo-500 transition-colors">
            <div className="p-3 bg-gray-100 rounded-full mb-3 group-hover:bg-indigo-50">
              <Upload size={24} />
            </div>
            <p className="text-sm font-medium text-gray-900 mb-1">Click to upload</p>
            <p className="text-xs text-gray-500">{subLabel}</p>
          </div>
        )}
      </div>
    </div>
  );
};
