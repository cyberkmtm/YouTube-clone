import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Video } from "../types";
import {
  formatTimeAgo,
  decodeHtml,
  formatViewCount,
  getRandomDuration,
} from "../utils";

interface VideoListCardProps {
  video: Video;
  type?: "search" | "related";
}

const VideoListCard: React.FC<VideoListCardProps> = ({
  video,
  type = "search",
}) => {
  const { id, snippet, statistics } = video;
  const videoId = typeof id === "string" ? id : id.videoId;

  if (!videoId) return null;

  const isRelated = type === "related";
  const duration = getRandomDuration(videoId);

  return (
    <Link
      to={`/video/${videoId}`}
      className={`flex gap-3 ${
        isRelated ? "mb-2" : "mb-4"
      } group cursor-pointer`}
    >
      <div
        className={`relative flex-shrink-0 ${
          isRelated ? "w-40 h-24" : "w-full sm:w-80 sm:h-44"
        } rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-800`}
      >
        <img
          src={snippet.thumbnails.medium.url}
          alt={snippet.title}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-200"
          loading="lazy"
        />
        <div className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 py-0.5 rounded font-medium">
          {duration}
        </div>
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        <h3
          className={`${
            isRelated ? "text-sm" : "text-base sm:text-lg"
          } font-medium text-black dark:text-white line-clamp-2 leading-tight mb-1`}
        >
          {decodeHtml(snippet.title)}
        </h3>

        <div className="text-xs text-gray-600 dark:text-gray-400 flex flex-wrap items-center gap-1 mb-1">
          {isRelated ? (
            <span>{snippet.channelTitle}</span>
          ) : (
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px]">
                {snippet.channelTitle.charAt(0)}
              </div>
              <span className="hover:text-black dark:hover:text-white">
                {snippet.channelTitle}
              </span>
              <CheckCircle size={12} />
            </div>
          )}
        </div>

        <div className="text-xs text-gray-600 dark:text-gray-400">
          {statistics ? formatViewCount(statistics.viewCount) : "10K"} views •{" "}
          {formatTimeAgo(snippet.publishedAt)}
        </div>
      </div>
    </Link>
  );
};

export default VideoListCard;
