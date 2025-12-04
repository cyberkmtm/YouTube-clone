export interface Thumbnail {
  url: string;
  width: number;
  height: number;
}

export interface VideoSnippet {
  publishedAt: string;
  channelId: string;
  title: string;
  description: string;
  thumbnails: {
    default: Thumbnail;
    medium: Thumbnail;
    high: Thumbnail;
    standard?: Thumbnail;
    maxres?: Thumbnail;
  };
  channelTitle: string;
  tags?: string[];
  categoryId?: string;
  liveBroadcastContent?: string;
}

export interface VideoStatistics {
  viewCount: string;
  likeCount: string;
  favoriteCount: string;
  commentCount: string;
}

export interface Video {
  kind: string;
  id: string | { videoId: string }; // Search results use object id, list uses string id
  snippet: VideoSnippet;
  statistics?: VideoStatistics;
}

export interface ChannelSnippet {
  title: string;
  description: string;
  customUrl: string;
  publishedAt: string;
  thumbnails: {
    default: Thumbnail;
    medium: Thumbnail;
    high: Thumbnail;
  };
  country?: string;
}

export interface ChannelStatistics {
  viewCount: string;
  subscriberCount: string;
  hiddenSubscriberCount: boolean;
  videoCount: string;
}

export interface Channel {
  kind: string;
  id: string;
  snippet: ChannelSnippet;
  statistics: ChannelStatistics;
  brandingSettings?: {
    image?: {
      bannerExternalUrl: string;
    };
  };
}

export interface CommentSnippet {
  textDisplay: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  likeCount: number;
  publishedAt: string;
}

export interface CommentThread {
  id: string;
  snippet: {
    topLevelComment: {
      id: string;
      snippet: CommentSnippet;
    };
    totalReplyCount: number;
  };
}

export type Category = "All" | "Music" | "Gaming" | "News" | "Sports" | "Education";
