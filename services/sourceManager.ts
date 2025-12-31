
import type { SourceConfig } from '../types';

const USER_SOURCES_KEY = 'user_novel_sources';

// Default, non-deletable sources.
const DEFAULT_SOURCES: SourceConfig[] = [
  {
    domain: 'paotia.com',
    language: 'zh',
    selectors: {
      titleSelector: 'h1.book_title',
      contentSelector: 'div#htmlContent',
      nextChapterSelector: 'a.next_page',
      previousChapterSelector: 'a.prev_page',
    },
    isDefault: true,
  },
];

/**
 * Loads user-defined sources from localStorage.
 * @returns An array of SourceConfig objects.
 */
const loadUserSources = (): SourceConfig[] => {
  try {
    const storedSources = localStorage.getItem(USER_SOURCES_KEY);
    return storedSources ? JSON.parse(storedSources) : [];
  } catch (error) {
    console.error("Failed to parse user sources from localStorage:", error);
    return [];
  }
};

/**
 * Saves user-defined sources to localStorage.
 * @param sources The array of user SourceConfig objects to save.
 */
const saveUserSources = (sources: SourceConfig[]) => {
  try {
    // Filter out any potential default sources before saving
    const userSourcesOnly = sources.filter(s => !s.isDefault);
    localStorage.setItem(USER_SOURCES_KEY, JSON.stringify(userSourcesOnly));
  } catch (error) {
    console.error("Failed to save user sources to localStorage:", error);
  }
};

/**
 * Retrieves all sources (default + user-added).
 * @returns A combined array of all available SourceConfigs.
 */
export const getSources = (): SourceConfig[] => {
  const userSources = loadUserSources();
  return [...DEFAULT_SOURCES, ...userSources];
};

/**
 * Adds a new source to the user's list and saves to localStorage.
 * @param newSource The source configuration to add.
 */
export const addSource = (newSource: Omit<SourceConfig, 'isDefault'>) => {
  const userSources = loadUserSources();
  // Prevent duplicates
  if (userSources.some(s => s.domain === newSource.domain) || DEFAULT_SOURCES.some(s => s.domain === newSource.domain)) {
      alert(`Nguồn với tên miền "${newSource.domain}" đã tồn tại.`);
      return;
  }
  const updatedSources = [...userSources, { ...newSource, isDefault: false }];
  saveUserSources(updatedSources);
};

/**
 * Deletes a source from the user's list and updates localStorage.
 * @param domain The domain of the source to delete.
 */
export const deleteSource = (domain: string) => {
  const userSources = loadUserSources();
  const updatedSources = userSources.filter(s => s.domain !== domain);
  saveUserSources(updatedSources);
};


/**
 * Analyzes a URL to find a matching source configuration from all available sources.
 * @param url The full URL of the novel chapter.
 * @returns The matching SourceConfig object, or undefined if not found.
 */
export const getSourceConfig = (url: string): SourceConfig | undefined => {
  try {
    const hostname = new URL(url).hostname;
    const domain = hostname.replace(/^www\./, '');
    const allSources = getSources();
    return allSources.find(source => source.domain === domain);
  } catch (error) {
    console.error("Invalid URL provided to getSourceConfig:", url, error);
    return undefined;
  }
};
