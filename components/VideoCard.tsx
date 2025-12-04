import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Video } from "../types";
import {
  formatViewCount,
  formatTimeAgo,
  decodeHtml,
  getRandomDuration,
} from "../utils";

interface VideoCardProps {
  video: Video;
}

const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const { id, snippet, statistics } = video;
  const videoId = typeof id === "string" ? id : id.videoId;

  // Generate a random but consistent duration based on the video ID
  const duration = getRandomDuration(videoId);

  return (
    <div className="flex flex-col gap-3 group cursor-pointer">
      <Link
        to={`/video/${videoId}`}
        className="relative aspect-video rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-800"
      >
        <img
          src={snippet.thumbnails.medium.url}
          alt={snippet.title}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-200"
          loading="lazy"
        />
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">
          {duration}
        </div>
      </Link>

      <div className="flex gap-3">
        <Link to={`/channel/${snippet.channelId}`} className="flex-shrink-0">
          <div className="w-9 h-9 rounded-full bg-gray-300 overflow-hidden">
            {/* We don't have channel avatar in video list response, using a placeholder logic or fetch separately. Using first letter fallback. */}
            <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-bold text-sm">
              {snippet.channelTitle.charAt(0).toUpperCase()}
            </div>
          </div>
        </Link>

        <div className="flex flex-col">
          <Link to={`/video/${videoId}`}>
            <h3
              className="text-sm font-bold text-black dark:text-white line-clamp-2 leading-tight mb-1"
              title={snippet.title}
            >
              {decodeHtml(snippet.title)}
            </h3>
          </Link>
          <Link
            to={`/channel/${snippet.channelId}`}
            className="text-xs text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white flex items-center gap-1"
          >
            {snippet.channelTitle}
            <CheckCircle
              size={12}
              className="text-gray-600 dark:text-gray-400"
            />
          </Link>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
            {statistics
              ? `${formatViewCount(statistics.viewCount)} views`
              : "Views unavailable"}{" "}
            • {formatTimeAgo(snippet.publishedAt)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
