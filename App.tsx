
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { UrlInputForm } from './components/UrlInputForm';
import { ChapterDisplay } from './components/ChapterDisplay';
import { TtsControls } from './components/TtsControls';
import { SourceManagerModal } from './components/SourceManagerModal';
import { fetchChapterContent } from './services/contentFetcherService';
import { translateTextToVietnamese } from './services/geminiService';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { addSource, deleteSource, getSources } from './services/sourceManager';
import type { Chapter, Voice, PlayerStatus, SourceConfig } from './types';

const App: React.FC = () => {
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const [nextChapter, setNextChapter] = useState<Chapter | null>(null);
  const [previousChapter, setPreviousChapter] = useState<Chapter | null>(null);
  
  const [statusMessage, setStatusMessage] = useState<string>('Dán link chương truyện để bắt đầu.');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [availableVoices, setAvailableVoices] = useState<Voice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<Voice | null>(null);
  
  // Audio playback state
  const [isListeningMode, setIsListeningMode] = useState(false);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState<number | null>(null);
  const paragraphsRef = useRef<string[]>([]);

  const isProcessingChapter = useRef(false);

  const { play, pause, resume, status: playerStatus } = useSpeechSynthesis({
    onEnd: () => {
      if (isListeningMode && currentParagraphIndex !== null) {
        // Automatically play the next paragraph
        playParagraph(currentParagraphIndex + 1);
      }
    },
  });

  const playParagraph = useCallback((index: number) => {
    if (index >= paragraphsRef.current.length) {
      // End of chapter, check for next chapter and auto-play
      if (nextChapter) {
        handleNextChapter(true); // true indicates it's an auto-play
      } else {
        setIsListeningMode(false);
        setCurrentParagraphIndex(null);
      }
      return;
    }
    setCurrentParagraphIndex(index);
    const chunk = paragraphsRef.current[index];
    if (selectedVoice) {
      play(chunk, selectedVoice);
    } else {
      console.warn("No voice selected, cannot play paragraph.");
    }
  }, [selectedVoice, play, nextChapter]);

  // Effect to load system voices
  useEffect(() => {
    const loadVoices = () => {
      const systemVoices = window.speechSynthesis.getVoices();
      const viVoices = systemVoices
        .filter(v => v.lang.startsWith('vi'))
        .map(v => ({ id: v.voiceURI, name: `${v.name} (${v.lang})`, lang: v.lang }));
      
      setAvailableVoices(viVoices);
      
      if (viVoices.length > 0 && !selectedVoice) {
        setSelectedVoice(viVoices[0]);
      }
    };
    
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();

    return () => {
        window.speechSynthesis.onvoiceschanged = null;
    };
  }, [selectedVoice]);


  // Source Management State
  const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
  const [sources, setSources] = useState<SourceConfig[]>(getSources());

  const handleAddSource = (newSource: Omit<SourceConfig, 'isDefault'>) => {
    addSource(newSource);
    setSources(getSources());
  };

  const handleDeleteSource = (domain: string) => {
    deleteSource(domain);
    setSources(getSources());
  };


  const processChapter = useCallback(async (url: string): Promise<Chapter | null> => {
    if (isProcessingChapter.current) return null;
    isProcessingChapter.current = true;
    
    try {
      setError(null);
      setStatusMessage('Đang tải nội dung chương...');
      const { title, content: originalContent, nextChapterUrl, previousChapterUrl } = await fetchChapterContent(url);
      
      const isLikelyVietnamese = (text: string): boolean => {
          const viChars = text.match(/[áàảãạăắằẳẵặâấầẩẫậđéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵ]/gi);
          return viChars !== null && viChars.length > 50; // Use a higher threshold
      };

      let translatedContent: string;

      if (isLikelyVietnamese(originalContent)) {
          translatedContent = originalContent;
          setStatusMessage('Phát hiện chương tiếng Việt, không cần dịch.');
      } else {
          setStatusMessage('Đang dịch truyện...');
          translatedContent = await translateTextToVietnamese(originalContent);
      }
      
      return {
        url,
        title,
        originalContent,
        translatedContent,
        nextChapterUrl,
        previousChapterUrl
      };
    } catch (err) {
        console.error(err);
        const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định.';
        setError(`Lỗi: ${errorMessage}`);
        setStatusMessage('Dán link chương truyện để bắt đầu.');
        return null;
    } finally {
        isProcessingChapter.current = false;
    }
  }, []);


  const handleUrlSubmit = useCallback(async (url: string) => {
    setIsLoading(true);
    setIsListeningMode(false);
    setCurrentParagraphIndex(null);
    setNextChapter(null);
    setPreviousChapter(null);
    window.speechSynthesis.cancel();
    setError(null);
    setCurrentChapter(null);

    try {
      const chapter = await processChapter(url);
      if (chapter) {
        setCurrentChapter(chapter);
        paragraphsRef.current = chapter.translatedContent.split('\n').filter(p => p.trim() !== '');
        setStatusMessage(`Đã xử lý xong: ${chapter.title}`);
      }
    } catch (err) {
      // General error handling is now sufficient
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định.';
      setError(`Lỗi: ${errorMessage}`);
      setStatusMessage('Dán link chương truyện để bắt đầu.');
    } finally {
      setIsLoading(false);
    }
  }, [processChapter]);

  // Effects to pre-fetch next and previous chapters
  useEffect(() => {
    if (currentChapter?.nextChapterUrl && !nextChapter) {
      processChapter(currentChapter.nextChapterUrl).then(setNextChapter);
    }
    if (currentChapter?.previousChapterUrl && !previousChapter) {
      processChapter(currentChapter.previousChapterUrl).then(setPreviousChapter);
    }
  }, [currentChapter, nextChapter, previousChapter, processChapter]);
  
  const handleStartListening = useCallback(() => {
    if (!currentChapter || availableVoices.length === 0) {
      if(availableVoices.length === 0) {
        alert("Không tìm thấy giọng đọc tiếng Việt nào trên trình duyệt của bạn.");
      }
      return;
    }
    setIsListeningMode(true);
    playParagraph(0);
  }, [currentChapter, playParagraph, availableVoices]);

  const handlePlayPause = useCallback(() => {
    if (playerStatus === 'PLAYING') {
      pause();
    } else if (playerStatus === 'PAUSED') {
      resume();
    }
  }, [playerStatus, pause, resume]);

  const handleNextChapter = useCallback((autoPlay = false) => {
    if (nextChapter) {
      window.speechSynthesis.cancel();
      setPreviousChapter(currentChapter);
      setCurrentChapter(nextChapter);
      setNextChapter(null);
      paragraphsRef.current = nextChapter.translatedContent.split('\n').filter(p => p.trim() !== '');
      if (autoPlay || isListeningMode) {
        playParagraph(0);
      } else {
        setCurrentParagraphIndex(null);
      }
    }
  }, [nextChapter, currentChapter, isListeningMode, playParagraph]);
  
  const handlePreviousChapter = useCallback(() => {
    if (previousChapter) {
      window.speechSynthesis.cancel();
      setNextChapter(currentChapter);
      setCurrentChapter(previousChapter);
      setPreviousChapter(null);
      paragraphsRef.current = previousChapter.translatedContent.split('\n').filter(p => p.trim() !== '');
      if (isListeningMode) {
        playParagraph(0);
      } else {
        setCurrentParagraphIndex(null);
      }
    }
  }, [previousChapter, currentChapter, isListeningMode, playParagraph]);

  const handleJumpToChapter = useCallback((chapterNumber: number) => {
    if (!currentChapter?.url) return;
  
    try {
      const newUrl = currentChapter.url.replace(/(\d+)(?!.*\d)/, chapterNumber.toString());
      if (newUrl !== currentChapter.url) {
        handleUrlSubmit(newUrl);
      } else {
        alert("Không thể xác định số chương từ URL hiện tại.");
      }
    } catch (error) {
      console.error("Error constructing jump-to URL:", error);
      alert("Đã xảy ra lỗi khi cố gắng chuyển chương.");
    }
  }, [currentChapter, handleUrlSubmit]);


  return (
    <>
      <div className="min-h-screen bg-gray-900 text-gray-300 font-sans flex flex-col">
        <header className="bg-gray-800 shadow-lg p-4 sticky top-0 z-10">
          <div className="container mx-auto max-w-4xl flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-cyan-400">Trình Dịch Truyện AI</h1>
                <p className="text-sm text-gray-400">Dịch và nghe truyện Trung Quốc với AI</p>
              </div>
              <button
                onClick={() => setIsSourceModalOpen(true)}
                className="bg-gray-700 text-white font-semibold px-4 py-2 rounded-md hover:bg-gray-600 transition-colors duration-200"
              >
                Quản lý nguồn
              </button>
          </div>
        </header>

        <main className="flex-grow container mx-auto p-4 max-w-4xl w-full">
          <UrlInputForm onSubmit={handleUrlSubmit} isLoading={isLoading} />
          
          {error && (
            <div className="mt-4 bg-red-800 border border-red-600 text-red-200 px-4 py-3 rounded-lg" role="alert">
              {error}
            </div>
          )}

          <ChapterDisplay
            chapter={currentChapter}
            isLoading={isLoading}
            statusMessage={statusMessage}
            isListeningMode={isListeningMode}
            onStartListening={handleStartListening}
            currentParagraphIndex={currentParagraphIndex}
          />

        </main>

        {isListeningMode && currentChapter && (
          <TtsControls
            status={playerStatus}
            onPlayPause={handlePlayPause}
            availableVoices={availableVoices}
            selectedVoice={selectedVoice}
            onVoiceChange={setSelectedVoice}
            onNextChapter={handleNextChapter}
            onPreviousChapter={handlePreviousChapter}
            onJumpToChapter={handleJumpToChapter}
            isNextDisabled={!nextChapter}
            isPrevDisabled={!previousChapter}
          />
        )}
      </div>

      <SourceManagerModal
        isOpen={isSourceModalOpen}
        onClose={() => setIsSourceModalOpen(false)}
        sources={sources}
        onAddSource={handleAddSource}
        onDeleteSource={handleDeleteSource}
      />
    </>
  );
};

export default App;
