import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { youtubeService } from "../services/api";
import { Video, CommentThread, Channel } from "../types";
import VideoListCard from "../components/VideoListCard";
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  MoreHorizontal,
  Download,
} from "lucide-react";
import { formatViewCount, formatTimeAgo, decodeHtml } from "../utils";
import { useAppContext } from "../context/AppContext";

const VideoDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<Video | null>(null);
  const [channel, setChannel] = useState<Channel | null>(null);
  const [comments, setComments] = useState<CommentThread[]>([]);
  const [relatedVideos, setRelatedVideos] = useState<Video[]>([]);
  const [isDescriptionExpanded, setDescriptionExpanded] = useState(false);
  const { setSidebarOpen } = useAppContext();

  useEffect(() => {
    // Automatically close sidebar when viewing a video for better immersion
    setSidebarOpen(false);
  }, [setSidebarOpen]);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      window.scrollTo(0, 0);

      // 1. Fetch Video Details
      const videoData = await youtubeService.getVideoDetails(id);
      setVideo(videoData);

      if (videoData) {
        // 2. Fetch Related videos using the title (contextual search) for better results
        const relatedData = await youtubeService.getRelatedVideos(
          id,
          videoData.snippet.title
        );
        setRelatedVideos(relatedData);

        // 3. Fetch Channel Details
        if (videoData.snippet?.channelId) {
          const channelData = await youtubeService.getChannelDetails(
            videoData.snippet.channelId
          );
          setChannel(channelData);
        }
      }

      // 4. Fetch Comments
      const commentsData = await youtubeService.getComments(id);
      setComments(commentsData);
    };
    fetchData();
  }, [id]);

  if (!video || !id)
    return (
      <div className="h-screen flex items-center justify-center dark:text-white">
        Loading...
      </div>
    );

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4 md:p-6 bg-white dark:bg-yt-black min-h-screen">
      {/* Main Content */}
      <div className="flex-1">
        {/* Video Player */}
        <div className="w-full aspect-video bg-black rounded-xl overflow-hidden mb-4 shadow-lg">
          <iframe
            src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0`}
            title={video.snippet.title}
            className="w-full h-full"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        </div>

        {/* Title */}
        <h1 className="text-xl md:text-2xl font-bold dark:text-white mb-2">
          {decodeHtml(video.snippet.title)}
        </h1>

        {/* Action Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-300 overflow-hidden">
              {channel?.snippet.thumbnails.default.url && (
                <img src={channel.snippet.thumbnails.default.url} alt="" />
              )}
            </div>
            <div className="flex flex-col">
              <h3 className="font-bold text-sm md:text-base dark:text-white">
                {video.snippet.channelTitle}
              </h3>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {channel?.statistics
                  ? formatViewCount(channel.statistics.subscriberCount)
                  : "1M"}{" "}
                subscribers
              </span>
            </div>
            <button className="ml-4 px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-full font-medium text-sm hover:opacity-90">
              Subscribe
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center bg-gray-100 dark:bg-[#272727] rounded-full overflow-hidden">
              <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-200 dark:hover:bg-[#3f3f3f] border-r border-gray-300 dark:border-[#3f3f3f]">
                <ThumbsUp size={20} className="dark:text-white" />
                <span className="text-sm font-medium dark:text-white">
                  {formatViewCount(video.statistics?.likeCount)}
                </span>
              </button>
              <button className="px-4 py-2 hover:bg-gray-200 dark:hover:bg-[#3f3f3f]">
                <ThumbsDown size={20} className="dark:text-white" />
              </button>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-[#272727] rounded-full hover:bg-gray-200 dark:hover:bg-[#3f3f3f]">
              <Share2 size={20} className="dark:text-white" />
              <span className="text-sm font-medium dark:text-white hidden sm:block">
                Share
              </span>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-[#272727] rounded-full hover:bg-gray-200 dark:hover:bg-[#3f3f3f]">
              <Download size={20} className="dark:text-white" />
              <span className="text-sm font-medium dark:text-white hidden sm:block">
                Download
              </span>
            </button>
            <button className="p-2 bg-gray-100 dark:bg-[#272727] rounded-full hover:bg-gray-200 dark:hover:bg-[#3f3f3f]">
              <MoreHorizontal size={20} className="dark:text-white" />
            </button>
          </div>
        </div>

        {/* Description Box */}
        <div
          className="bg-gray-100 dark:bg-[#272727] rounded-xl p-3 cursor-pointer hover:bg-gray-200 dark:hover:bg-[#3f3f3f] transition-colors"
          onClick={() => setDescriptionExpanded(!isDescriptionExpanded)}
        >
          <div className="flex gap-2 font-bold text-sm mb-1 dark:text-white">
            <span>{formatViewCount(video.statistics?.viewCount)} views</span>
            <span>{formatTimeAgo(video.snippet.publishedAt)}</span>
            <span className="text-gray-500">...more</span>
          </div>
          <p
            className={`text-sm whitespace-pre-wrap dark:text-white ${
              !isDescriptionExpanded ? "line-clamp-2" : ""
            }`}
          >
            {video.snippet.description}
          </p>
          {!isDescriptionExpanded && (
            <span className="text-sm font-medium mt-1 block dark:text-white">
              Show more
            </span>
          )}
        </div>

        {/* Comments Section */}
        <div className="mt-6">
          <div className="flex items-center gap-6 mb-4">
            <h3 className="text-xl font-bold dark:text-white">
              {video.statistics?.commentCount || 0} Comments
            </h3>
          </div>

          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <img
                  src={
                    comment.snippet.topLevelComment.snippet
                      .authorProfileImageUrl
                  }
                  alt=""
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs dark:text-white">
                      {
                        comment.snippet.topLevelComment.snippet
                          .authorDisplayName
                      }
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatTimeAgo(
                        comment.snippet.topLevelComment.snippet.publishedAt
                      )}
                    </span>
                  </div>
                  <p className="text-sm dark:text-white">
                    {decodeHtml(
                      comment.snippet.topLevelComment.snippet.textDisplay
                    )}
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1 cursor-pointer">
                      <ThumbsUp size={14} />
                      <span className="text-xs">
                        {comment.snippet.topLevelComment.snippet.likeCount ||
                          ""}
                      </span>
                    </div>
                    <ThumbsDown size={14} className="cursor-pointer" />
                    <span className="text-xs font-medium cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 px-2 py-1 rounded-full">
                      Reply
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommended Videos (Sidebar on desktop) */}
      <div className="lg:w-[350px] flex-shrink-0">
        <h3 className="font-bold text-lg mb-3 dark:text-white lg:hidden">
          Up Next
        </h3>
        <div className="flex flex-col">
          {relatedVideos.map((vid, i) => (
            <VideoListCard key={i} video={vid} type="related" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default VideoDetails;
