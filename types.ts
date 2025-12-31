
export interface Chapter {
  url: string;
  title: string;
  originalContent: string;
  translatedContent: string;
  nextChapterUrl: string | null;
  previousChapterUrl: string | null;
  audioContents?: string[]; // base64 encoded audio chunks - now optional
}

export interface Voice {
  id: string; // voiceURI from SpeechSynthesisVoice
  name: string;
  lang: string;
}

export type PlayerStatus = 'IDLE' | 'LOADING' | 'PLAYING' | 'PAUSED' | 'ENDED';

export interface SourceConfig {
  domain: string;
  language: 'zh';
  selectors: {
    titleSelector: string;
    contentSelector: string;
    nextChapterSelector: string;
    previousChapterSelector: string;
  };
  isDefault?: boolean; // To distinguish default sources from user-added ones
}

export interface ScrapedSelectors {
    titleSelector: string;
    contentSelector: string;
    nextChapterSelector: string;
    previousChapterSelector: string;
}
