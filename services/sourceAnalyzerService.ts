
import { BACKEND_API_URL } from '../config';
import type { ScrapedSelectors } from '../types';

/**
 * Sends a URL to the backend for scraping and AI analysis.
 * The backend handles fetching the HTML and calling the Gemini API.
 * @param sampleUrl The URL of a sample chapter to analyze.
 * @returns A promise that resolves with the scraped CSS selectors.
 */
export const analyzeSourceFromUrl = async (sampleUrl: string): Promise<ScrapedSelectors> => {
    if (!BACKEND_API_URL) {
        throw new Error('URL của backend chưa được cấu hình. Vui lòng kiểm tra file config.ts');
    }

    try {
        // The backend endpoint now handles both scraping and AI analysis.
        const response = await fetch(`${BACKEND_API_URL}/api/analyze?url=${encodeURIComponent(sampleUrl)}`);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Lỗi không xác định từ server.' }));
            throw new Error(`Backend server returned status ${response.status}: ${errorData.error}`);
        }

        const selectors: ScrapedSelectors = await response.json();

        // Basic validation of the response from the backend
        if (!selectors.titleSelector || !selectors.contentSelector || !selectors.nextChapterSelector || !selectors.previousChapterSelector) {
             throw new Error("Phản hồi từ AI không hợp lệ hoặc thiếu các selector cần thiết.");
        }

        return selectors;
    } catch (error) {
        console.error("Error analyzing source via backend:", error);
        if (error instanceof Error) {
            throw new Error(`Không thể phân tích nguồn: ${error.message}`);
        }
        throw new Error('Lỗi không xác định khi phân tích nguồn truyện.');
    }
};
