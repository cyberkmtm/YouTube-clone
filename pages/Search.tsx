import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { youtubeService } from '../services/api';
import { Video } from '../types';
import VideoListCard from '../components/VideoListCard';
import { useAppContext } from '../context/AppContext';

const Search: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const { sidebarOpen } = useAppContext();

  useEffect(() => {
    const loadVideos = async () => {
      if (!query) return;
      setLoading(true);
      setVideos([]);
      const data = await youtubeService.searchVideos(query);
      setVideos(data.items);
      setNextPageToken(data.nextPageToken);
      setLoading(false);
    };
    loadVideos();
  }, [query]);

  const loadMore = async () => {
     if (!nextPageToken || !query) return;
     const data = await youtubeService.searchVideos(query, nextPageToken);
     setVideos(prev => [...prev, ...data.items]);
     setNextPageToken(data.nextPageToken);
  };

  return (
    <div className={`p-4 ${sidebarOpen ? 'md:ml-60' : ''} max-w-5xl mx-auto pb-20`}>
      {loading ? (
         <div className="flex flex-col gap-4">
            {[...Array(5)].map((_, i) => (
               <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-full sm:w-80 h-44 bg-gray-200 dark:bg-[#272727] rounded-lg"></div>
                  <div className="flex-1 space-y-3 py-2">
                     <div className="h-4 bg-gray-200 dark:bg-[#272727] w-3/4 rounded"></div>
                     <div className="h-3 bg-gray-200 dark:bg-[#272727] w-1/2 rounded"></div>
                  </div>
               </div>
            ))}
         </div>
      ) : (
        <div className="flex flex-col">
           {videos.length === 0 ? (
               <div className="text-center py-20 text-gray-500">No results found for "{query}"</div>
           ) : (
             <>
               {videos.map((video, idx) => (
                <VideoListCard key={`${typeof video.id === 'string' ? video.id : video.id.videoId}-${idx}`} video={video} type="search" />
               ))}
               
               {nextPageToken && (
                <div className="w-full flex justify-center mt-8">
                   <button 
                      onClick={loadMore}
                      className="px-6 py-2 bg-gray-100 dark:bg-[#272727] text-black dark:text-white rounded-full hover:bg-gray-200 dark:hover:bg-[#3f3f3f] font-medium transition-colors"
                    >
                      Load More Results
                   </button>
                </div>
               )}
             </>
           )}
        </div>
      )}
    </div>
  );
};

export default Search;