import axios from 'axios';
import { Video, Channel, CommentThread } from '../types';

// Safe environment variable access for both Vite and CRA
const getEnv = (key: string) => {
  try {
    // Check process.env (Create React App / Node)
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {
    // Ignore ReferenceErrors
  }

  try {
    // Check import.meta.env (Vite)
    if (typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env[key]) {
      return (import.meta as any).env[key];
    }
  } catch (e) {
    // Ignore errors
  }

  return '';
};

const API_KEY = getEnv('REACT_APP_YOUTUBE_API_KEY') || getEnv('VITE_YOUTUBE_API_KEY') || '';
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

// Simple in-memory cache
const cache = new Map<string, any>();

const apiClient = axios.create({
  baseURL: BASE_URL,
  params: {
    key: API_KEY,
  },
});

export interface PaginatedResult<T> {
  items: T[];
  nextPageToken?: string;
}

// YouTube Category IDs
const CATEGORY_IDS: Record<string, string> = {
  "Music": "10",
  "Gaming": "20",
  "News": "25",
  "Sports": "17",
  "Education": "27",
};

// Realistic Fallback Data
const mockTitles = [
  "Top 10 Places To Visit In 2024",
  "The Future of Artificial Intelligence",
  "lofi hip hop radio - beats to relax/study to",
  "Full Body Workout - 20 Minutes",
  "How to Cook the Perfect Steak",
  "SpaceX Starship Launch Highlights",
  "Minimalist Desk Setup Tour",
  "Understanding Quantum Computing",
  "Street Food Tour in Tokyo",
  "Relaxing Rain Sounds for Sleep",
  "Complete Python Course for Beginners",
  "Epic Gaming Moments Compilation"
];

const mockChannels = [
  "Travel Guide", "Tech Insider", "Lofi Girl", "Fitness Pro", "Chef Ramsey", 
  "Space News", "Tech Setup", "Science Today", "Foodie Heaven", "Nature Sounds",
  "Code Academy", "Gaming Hub"
];

const mockDescriptions = [
  "Join us as we explore the most amazing locations around the world. Don't forget to like and subscribe!",
  "A deep dive into the latest technology trends and what they mean for the future of humanity.",
  "Relax, study, or work to these chill beats. Updated weekly with new tracks.",
  "No equipment needed! meaningful exercises to get you in shape from the comfort of your home.",
  "Learn the secrets to cooking restaurant-quality meals in your own kitchen.",
  "Highlights from the latest mission. Incredible engineering and massive rockets.",
  "My productivity setup for coding and video editing. Links to all products in the description.",
  "Quantum physics explained in simple terms. You don't need a PhD to understand this.",
  "Tasting the best local dishes in the heart of the city. Warning: You will get hungry.",
  "Fall asleep fast with these soothing rain sounds. 10 hours of uninterrupted nature.",
  "From Zero to Hero. Master Python programming with this comprehensive crash course.",
  "The funniest and most skilled plays from the top gamers this week."
];

const mockVideos: Video[] = Array.from({ length: 12 }).map((_, i) => ({
  kind: 'youtube#video',
  id: `mock-${i}`,
  snippet: {
    publishedAt: new Date(Date.now() - i * 86400000 * 2).toISOString(),
    channelId: `mock-channel-${i}`,
    title: mockTitles[i % mockTitles.length],
    description: mockDescriptions[i % mockDescriptions.length],
    thumbnails: {
      default: { url: `https://picsum.photos/seed/${i + 100}/320/180`, width: 120, height: 90 },
      medium: { url: `https://picsum.photos/seed/${i + 100}/320/180`, width: 320, height: 180 },
      high: { url: `https://picsum.photos/seed/${i + 100}/480/360`, width: 480, height: 360 },
    },
    channelTitle: mockChannels[i % mockChannels.length],
  },
  statistics: {
    viewCount: (Math.floor(Math.random() * 5000000) + 10000).toString(),
    likeCount: (Math.floor(Math.random() * 100000)).toString(),
    favoriteCount: '0',
    commentCount: (Math.floor(Math.random() * 5000)).toString(),
  },
}));

export const youtubeService = {
  async searchVideos(query: string, pageToken?: string, categoryId?: string): Promise<PaginatedResult<Video>> {
    if (!API_KEY) return { items: mockVideos };

    const cacheKey = `search-${query}-${categoryId || 'all'}-${pageToken || 'first'}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    try {
      const response = await apiClient.get('/search', {
        params: {
          part: 'snippet',
          q: query,
          maxResults: 24,
          pageToken: pageToken,
          type: 'video',
          videoCategoryId: categoryId,
        },
      });

      const searchItems = response.data.items;
      const nextPageToken = response.data.nextPageToken;

      const videoIds = searchItems.map((item: any) => item.id.videoId).join(',');
      
      let itemsWithStats = searchItems;
      if (videoIds) {
        const statsResponse = await apiClient.get('/videos', {
          params: {
            part: 'snippet,statistics',
            id: videoIds,
          },
        });
        itemsWithStats = statsResponse.data.items;
      }

      const result = { items: itemsWithStats, nextPageToken };
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error("Error searching:", error);
      return { items: [] };
    }
  },

  async getTrendingVideos(category?: string, pageToken?: string): Promise<PaginatedResult<Video>> {
    if (!API_KEY) {
      // Return realistic mock data instead of empty/error
      return { items: mockVideos };
    }

    // Special handling for Education: The 'mostPopular' chart often returns 0 results for Education (ID 27).
    // We fallback to a search for 'education' within that category to ensure content.
    if (category === 'Education') {
        return this.searchVideos('education', pageToken, CATEGORY_IDS['Education']);
    }

    const cacheKey = `trending-${category || 'all'}-${pageToken || 'first'}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    try {
      const categoryId = category && CATEGORY_IDS[category] ? CATEGORY_IDS[category] : undefined;
      
      const response = await apiClient.get('/videos', {
        params: {
          part: 'snippet,statistics',
          chart: 'mostPopular',
          regionCode: 'US',
          maxResults: 24,
          pageToken: pageToken,
          videoCategoryId: categoryId,
        },
      });
      
      const result = {
        items: response.data.items,
        nextPageToken: response.data.nextPageToken
      };
      
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error("Error fetching trending:", error);
      return { items: mockVideos }; 
    }
  },

  async getVideoDetails(id: string): Promise<Video | null> {
    if (!API_KEY) {
      // Return a mock video if no key, so the details page doesn't crash
      const mock = mockVideos.find(v => v.id === id) || { ...mockVideos[0], id: id };
      return mock;
    }

    const cacheKey = `video-${id}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    try {
      const response = await apiClient.get('/videos', {
        params: {
          part: 'snippet,statistics',
          id: id,
        },
      });
      const data = response.data.items[0];
      cache.set(cacheKey, data);
      return data;
    } catch (error) {
      console.error("Error fetching video details:", error);
      return null;
    }
  },

  async getChannelDetails(id: string): Promise<Channel | null> {
    if (!API_KEY) return null;

    const cacheKey = `channel-${id}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    try {
      const response = await apiClient.get('/channels', {
        params: {
          part: 'snippet,statistics,brandingSettings',
          id: id,
        },
      });
      const data = response.data.items[0];
      cache.set(cacheKey, data);
      return data;
    } catch (error) {
      console.error("Error fetching channel:", error);
      return null;
    }
  },

  async getChannelVideos(channelId: string, pageToken?: string): Promise<PaginatedResult<Video>> {
    if (!API_KEY) return { items: mockVideos };

    const cacheKey = `channel-videos-${channelId}-${pageToken || 'first'}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    try {
       const response = await apiClient.get('/search', {
         params: {
           part: 'snippet',
           channelId: channelId,
           order: 'date',
           maxResults: 24,
           pageToken: pageToken,
           type: 'video'
         }
       });

       const searchItems = response.data.items;
       const nextPageToken = response.data.nextPageToken;
       
       const videoIds = searchItems.map((item: any) => item.id.videoId).join(',');
       
       let itemsWithStats = searchItems;
       if (videoIds) {
         const statsResponse = await apiClient.get('/videos', {
           params: {
             part: 'snippet,statistics',
             id: videoIds,
           },
         });
         itemsWithStats = statsResponse.data.items;
       }

       const result = { items: itemsWithStats, nextPageToken };
       cache.set(cacheKey, result);
       return result;

    } catch (error) {
       console.error("Error fetching channel videos:", error);
       return { items: [] };
    }
  },

  async getComments(videoId: string): Promise<CommentThread[]> {
    if (!API_KEY) return [];
     try {
      const response = await apiClient.get('/commentThreads', {
        params: {
          part: 'snippet',
          videoId: videoId,
          maxResults: 20,
        },
      });
      return response.data.items;
    } catch (error) {
      console.error("Error fetching comments:", error);
      return [];
    }
  },
  
  // Use search by title for better "Related" results as relatedToVideoId is often deprecated/restricted
  async getRelatedVideos(videoId: string, title?: string): Promise<Video[]> {
    if (!API_KEY) return mockVideos.slice(0, 8);
    try {
      // If we have a title, search for it (contextual matching)
      if (title) {
        const response = await apiClient.get('/search', {
          params: {
            part: 'snippet',
            q: title,
            type: 'video',
            maxResults: 10,
          },
        });
        // Filter out the current video from results if possible
        return response.data.items.filter((item: any) => item.id.videoId !== videoId);
      }

      // Fallback to relatedToVideoId (might fail or return empty on some keys)
      const response = await apiClient.get('/search', {
        params: {
          part: 'snippet',
          relatedToVideoId: videoId,
          type: 'video',
          maxResults: 10,
        },
      });
      return response.data.items;
    } catch (error) {
       console.error("Error fetching related videos", error);
       return [];
    }
  }
};