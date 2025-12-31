
import { getSourceConfig } from './sourceManager';
import { BACKEND_API_URL } from '../config'; // Import the centralized URL

interface FetchedChapter {
    title: string;
    content: string; // The original Chinese text
    nextChapterUrl: string | null;
    previousChapterUrl: string | null;
}

/**
 * Fetches the rendered HTML of a URL from our backend scraper.
 * @param targetUrl The URL to scrape.
 * @returns A promise that resolves with the HTML string.
 */
const fetchRenderedHtmlFromBackend = async (targetUrl: string): Promise<string> => {
    // Check if the backend URL is set
    if (!BACKEND_API_URL) {
        throw new Error('URL của backend chưa được cấu hình. Vui lòng kiểm tra file config.ts');
    }

    try {
        const response = await fetch(`${BACKEND_API_URL}/api/scrape?url=${encodeURIComponent(targetUrl)}`);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Unknown server error' }));
            throw new Error(`Backend server returned status ${response.status}: ${errorData.error}`);
        }
        
        const data = await response.json();
        return data.html;

    } catch (error) {
        console.error("Error fetching from backend:", error);
        // Provide a more user-friendly error message
        if (error instanceof TypeError) { // This often indicates a network error or CORS issue
             throw new Error('Lỗi mạng hoặc kết nối đến backend thất bại. Hãy kiểm tra kết nối internet và đảm bảo backend đang hoạt động.');
        }
        throw new Error('Không thể kết nối đến server backend. Hãy đảm bảo server đang chạy và không bị tường lửa chặn.');
    }
};

export const fetchChapterContent = async (url: string): Promise<FetchedChapter> => {
    const config = getSourceConfig(url);
    if (!config) {
        throw new Error('Nguồn truyện không được hỗ trợ. Vui lòng thử một trang web khác hoặc thêm nguồn mới trong phần Quản lý.');
    }

    try {
        const htmlString = await fetchRenderedHtmlFromBackend(url);

        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlString, 'text/html');

        const titleElement = doc.querySelector(config.selectors.titleSelector);
        const contentElement = doc.querySelector(config.selectors.contentSelector);
        const nextChapterElement = doc.querySelector(config.selectors.nextChapterSelector);
        const prevChapterElement = doc.querySelector(config.selectors.previousChapterSelector);

        if (!titleElement || !contentElement) {
            throw new Error('Không thể trích xuất dữ liệu. Cấu hình CSS selector cho nguồn này có thể không chính xác hoặc trang web đã thay đổi.');
        }

        const title = (titleElement.textContent || '').trim();
        const content = (contentElement.textContent || '').trim();

        // A basic check to see if content was loaded.
        if (!content || content.length < 50) {
            console.warn("Content seems empty or very short. The backend might have been blocked or the selector is wrong.");
        }
        
        const createFullUrl = (element: Element | null): string | null => {
            if (element) {
                const hrefAttr = (element as HTMLAnchorElement).getAttribute('href');
                if (hrefAttr && hrefAttr.trim() !== '' && hrefAttr.trim() !== '#') {
                    // Use the original URL as the base for resolving relative paths
                    return new URL(hrefAttr, url).href;
                }
            }
            return null;
        }

        const nextChapterUrl = createFullUrl(nextChapterElement);
        const previousChapterUrl = createFullUrl(prevChapterElement);
        
        return { title, content, nextChapterUrl, previousChapterUrl };

    } catch (e) {
        console.error("fetchChapterContent error:", e);
        if (e instanceof Error) {
            throw new Error(`Lỗi khi tải hoặc phân tích nội dung trang: ${e.message}`);
        }
        throw new Error('Lỗi không xác định khi tải chương truyện.');
    }
};
