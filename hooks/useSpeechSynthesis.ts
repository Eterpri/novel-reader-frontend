
import { useState, useCallback, useRef, useEffect } from 'react';
import type { PlayerStatus, Voice } from '../types';

interface UseSpeechSynthesisProps {
    onEnd?: () => void;
}

export const useSpeechSynthesis = ({ onEnd }: UseSpeechSynthesisProps) => {
    const [status, setStatus] = useState<PlayerStatus>('IDLE');
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
    
    const onEndRef = useRef(onEnd);
    useEffect(() => {
        onEndRef.current = onEnd;
    }, [onEnd]);
    
    const play = useCallback((text: string, voice: Voice) => {
        if (!window.speechSynthesis) {
            console.error("Speech Synthesis not supported by this browser.");
            return;
        }

        // Cancel any previous speech to start fresh
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        const systemVoices = window.speechSynthesis.getVoices();
        const selectedSystemVoice = systemVoices.find(v => v.voiceURI === voice.id);
        
        if (selectedSystemVoice) {
            utterance.voice = selectedSystemVoice;
        } else {
            console.warn(`Could not find system voice for URI: ${voice.id}. Using default.`);
        }

        utterance.onstart = () => {
            setStatus('PLAYING');
        };
        
        utterance.onpause = () => {
            setStatus('PAUSED');
        };

        utterance.onresume = () => {
            setStatus('PLAYING');
        };

        utterance.onend = () => {
            setStatus('ENDED');
            onEndRef.current?.();
        };

        utterance.onerror = (event) => {
            console.error("SpeechSynthesis Error:", event.error);
            setStatus('IDLE');
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
        setStatus('LOADING'); // Brief loading state until onstart fires

    }, []);

    const pause = useCallback(() => {
        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
        }
    }, []);
    
    const resume = useCallback(() => {
        if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
        }
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    return { play, pause, resume, status };
};
