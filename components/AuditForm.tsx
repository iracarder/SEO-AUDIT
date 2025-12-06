import React, { useState, useRef } from 'react';
import { Search, Upload, X, Globe, ImageIcon } from 'lucide-react';
import { ImagePreview } from '../types';
import { fileToGenerativePart } from '../services/geminiService';

interface AuditFormProps {
  onAudit: (url: string, imageBase64: string | null) => void;
  isLoading: boolean;
}

const AuditForm: React.FC<AuditFormProps> = ({ onAudit, isLoading }) => {
  const [url, setUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<ImagePreview | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const base64 = await fileToGenerativePart(file);
        const url = URL.createObjectURL(file);
        setImagePreview({ file, base64, url });
      } catch (err) {
        console.error("File read error", err);
      }
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onAudit(url, imagePreview?.base64 || null);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm shadow-xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* URL Input */}
        <div>
          <label htmlFor="url-input" className="block text-sm font-medium text-slate-400 mb-2">
            Адрес сайта (URL)
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Globe className="h-5 w-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
            </div>
            <input
              id="url-input"
              type="url"
              required
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="block w-full pl-12 pr-4 py-4 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        {/* Image Upload Area */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2">
            Скриншот интерфейса (Рекомендуется для UI/UX)
          </label>
          
          {!imagePreview ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 hover:border-cyan-500 hover:text-cyan-400 hover:bg-slate-800/50 cursor-pointer transition-all group"
            >
              <div className="p-3 bg-slate-800 rounded-full mb-3 group-hover:bg-slate-700 transition-colors">
                <Upload className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium">Нажмите или перетащите скриншот</p>
              <p className="text-xs text-slate-600 mt-1">PNG, JPG до 5MB</p>
            </div>
          ) : (
            <div className="relative group inline-block">
              <img 
                src={imagePreview.url} 
                alt="Preview" 
                className="h-32 w-auto object-cover rounded-lg border border-slate-600 shadow-md" 
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-lg hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !url}
          className={`w-full py-4 px-6 rounded-xl font-bold text-lg text-white shadow-lg flex items-center justify-center space-x-2 transition-all transform hover:scale-[1.01] active:scale-[0.99] ${
            isLoading 
              ? 'bg-slate-700 cursor-not-allowed' 
              : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 hover:shadow-cyan-500/20'
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Проводим анализ...</span>
            </>
          ) : (
            <>
              <Search className="h-5 w-5" />
              <span>Начать Аудит</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default AuditForm;