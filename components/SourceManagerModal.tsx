
import React, { useState } from 'react';
import type { SourceConfig } from '../types';
import { analyzeSourceFromUrl } from '../services/sourceAnalyzerService';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface SourceManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  sources: SourceConfig[];
  onAddSource: (newSource: Omit<SourceConfig, 'isDefault'>) => void;
  onDeleteSource: (domain: string) => void;
}

export const SourceManagerModal: React.FC<SourceManagerModalProps> = ({
  isOpen,
  onClose,
  sources,
  onAddSource,
  onDeleteSource,
}) => {
  const [sampleUrl, setSampleUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisStatus, setAnalysisStatus] = useState<string>('');


  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sampleUrl.trim()) {
      alert('Vui lòng nhập link chương mẫu.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const url = new URL(sampleUrl);
      const domain = url.hostname.replace(/^www\./, '');
      
      setAnalysisStatus('Đang gửi yêu cầu đến server...');
      const selectors = await analyzeSourceFromUrl(sampleUrl);
      setAnalysisStatus('Đã nhận được cấu hình từ AI!');

      onAddSource({
        domain,
        language: 'zh',
        selectors: selectors,
      });

      setSampleUrl('');
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Lỗi không xác định.';
        setAnalysisError(errorMessage);
    } finally {
      setIsAnalyzing(false);
      setAnalysisStatus('');
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-800 text-gray-300 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-cyan-400">Quản lý nguồn truyện</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </header>

        <div className="p-6 overflow-y-auto">
          <form onSubmit={handleSubmit} className="bg-gray-700 p-4 rounded-lg mb-6">
            <h3 className="text-lg font-semibold mb-3 text-white">Thêm nguồn mới bằng AI</h3>
            <p className="text-sm text-gray-400 mb-3">
              Dán link một chương truyện (vd: https://www.paotia.com/book/some-book/1.html). AI sẽ tự động phân tích và tạo cấu hình.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input 
                name="sampleUrl" 
                value={sampleUrl} 
                onChange={(e) => setSampleUrl(e.target.value)} 
                placeholder="Dán link chương mẫu vào đây..." 
                className="input-field flex-grow"
                disabled={isAnalyzing}
              />
              <button type="submit" className="bg-cyan-600 text-white font-semibold py-2 px-6 rounded-md hover:bg-cyan-500 transition-colors flex items-center justify-center disabled:bg-gray-600" disabled={isAnalyzing || !sampleUrl.trim()}>
                {isAnalyzing ? (
                  <>
                    <SpinnerIcon className="w-5 h-5 mr-2"/>
                    {analysisStatus || 'Đang phân tích...'}
                  </>
                ) : (
                  'Phân tích & Thêm'
                )}
              </button>
            </div>
            {analysisError && <p className="text-red-400 text-sm mt-2">{analysisError}</p>}
          </form>

          <div>
            <h3 className="text-lg font-semibold mb-3 text-white">Danh sách nguồn</h3>
            <div className="space-y-3">
              {sources.map(source => (
                <div key={source.domain} className="bg-gray-700 p-3 rounded-md flex justify-between items-center">
                  <div>
                    <strong className="text-cyan-500">{source.domain}</strong>
                    {source.isDefault && <span className="text-xs bg-gray-600 text-gray-300 px-2 py-1 rounded-full ml-2">Mặc định</span>}
                  </div>
                  {!source.isDefault && (
                    <button onClick={() => onDeleteSource(source.domain)} className="text-red-400 hover:text-red-300 text-sm font-semibold">Xóa</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`.input-field { background-color: #2d2d2d; color: #d1d5db; border: 1px solid #4b5563; border-radius: 0.375rem; padding: 0.5rem 0.75rem; width: 100%; } .input-field::placeholder { color: #9ca3af; }`}</style>
    </div>
  );
};
