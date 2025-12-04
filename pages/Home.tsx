import React, { useEffect, useState } from "react";
import { youtubeService } from "../services/api";
import { Video, Category } from "../types";
import VideoCard from "../components/VideoCard";
import { useAppContext } from "../context/AppContext";

const CATEGORIES: Category[] = [
  "All",
  "Music",
  "Gaming",
  "News",
  "Sports",
  "Education",
];

const Home: React.FC = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(
    undefined
  );
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");
  const { sidebarOpen } = useAppContext();

  useEffect(() => {
    const loadVideos = async () => {
      setLoading(true);
      setVideos([]); // Clear videos on category change
      const data = await youtubeService.getTrendingVideos(
        selectedCategory === "All" ? undefined : selectedCategory
      );
      setVideos(data.items);
      setNextPageToken(data.nextPageToken);
      setLoading(false);
    };
    loadVideos();
  }, [selectedCategory]);

  const loadMore = async () => {
    if (!nextPageToken) return;
    const data = await youtubeService.getTrendingVideos(
      selectedCategory === "All" ? undefined : selectedCategory,
      nextPageToken
    );
    setVideos((prev) => [...prev, ...data.items]);
    setNextPageToken(data.nextPageToken);
  };

  return (
    <div
      className={`p-4 md:p-6 pt-0 ${
        sidebarOpen ? "md:ml-60" : ""
      } transition-all duration-300 pb-20`}
    >
      {/* Category Pills */}
      <div className="sticky top-14 z-40 bg-white dark:bg-yt-black py-3 -mx-4 px-4 md:-mx-6 md:px-6 mb-4 border-b border-gray-200 dark:border-gray-800 flex gap-3 overflow-x-auto no-scrollbar">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedCategory === category
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "bg-gray-100 text-black hover:bg-gray-200 dark:bg-[#272727] dark:text-white dark:hover:bg-[#3f3f3f]"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-4">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="flex flex-col gap-3">
              <div className="aspect-video bg-gray-200 dark:bg-[#272727] rounded-xl animate-pulse" />
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-[#272727] flex-shrink-0 animate-pulse" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-4 bg-gray-200 dark:bg-[#272727] rounded w-full animate-pulse" />
                  <div className="h-3 bg-gray-200 dark:bg-[#272727] rounded w-2/3 animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-4">
            {videos.map((video, index) => (
              <VideoCard
                key={`${
                  typeof video.id === "string" ? video.id : video.id.videoId
                }-${index}`}
                video={video}
              />
            ))}
          </div>

          {nextPageToken && (
            <div className="w-full flex justify-center mt-10">
              <button
                onClick={loadMore}
                className="px-6 py-2 bg-gray-100 dark:bg-[#272727] text-black dark:text-white rounded-full hover:bg-gray-200 dark:hover:bg-[#3f3f3f] font-medium transition-colors"
              >
                Load More
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
