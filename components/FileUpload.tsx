import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X, Plus } from 'lucide-react';

interface FileUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  disabled: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ images, onImagesChange, disabled }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFiles = (files: FileList | File[]) => {
    const newImages: string[] = [];
    let processedCount = 0;
    const totalFiles = files.length;

    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        newImages.push(result);
        processedCount++;
        
        if (processedCount === totalFiles) {
          // Limit to 4 images total for better layout
          const combined = [...images, ...newImages].slice(0, 4);
          onImagesChange(combined);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
    // Reset input so same file can be selected again if needed
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onImagesChange(newImages);
  };

  // If we have images, show the grid view with an "Add More" option if < 4
  if (images.length > 0) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="grid grid-cols-2 gap-4">
          {images.map((img, idx) => (
            <div key={idx} className="relative aspect-square rounded-2xl border-2 border-brand-100 overflow-hidden group shadow-sm">
              <img src={img} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
              <button
                onClick={() => removeImage(idx)}
                disabled={disabled}
                className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow-sm hover:bg-red-50 text-red-500 transition-all opacity-0 group-hover:opacity-100"
              >
                <X size={16} />
              </button>
            </div>
          ))}
          
          {images.length < 4 && (
             <div
             onClick={() => !disabled && inputRef.current?.click()}
             className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-brand-300 hover:bg-brand-50 transition-colors text-slate-400 hover:text-brand-500"
           >
             <Plus size={24} />
             <span className="text-xs font-medium mt-1">Add Photo</span>
           </div>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept="image/*"
          multiple
          onChange={handleChange}
          disabled={disabled}
        />
      </div>
    );
  }

  // Default "Empty" State
  return (
    <div
      className={`relative w-full max-w-md mx-auto aspect-[4/3] rounded-2xl border-4 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer
        ${dragActive ? 'border-brand-400 bg-brand-50' : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/*"
        multiple
        onChange={handleChange}
        disabled={disabled}
      />
      
      <div className="p-8 text-center space-y-4">
        <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center transition-colors ${dragActive ? 'bg-brand-200 text-brand-600' : 'bg-slate-100 text-slate-400'}`}>
          <Upload size={32} />
        </div>
        <div>
          <h3 className="text-lg font-display font-semibold text-slate-700">
            Upload photos
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Drag & drop or click to choose<br/>(Max 4 photos)
          </p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;