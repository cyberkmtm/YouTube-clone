import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { youtubeService } from '../services/api';
import { Channel, Video } from '../types';
import VideoCard from '../components/VideoCard';
import { useAppContext } from '../context/AppContext';
import { formatViewCount, decodeHtml } from '../utils';
import { Bell } from 'lucide-react';

const ChannelDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [channel, setChannel] = useState<Channel | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'videos' | 'about'>('videos');
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const { sidebarOpen } = useAppContext();

  useEffect(() => {
    const fetchChannelData = async () => {
      if (!id) return;
      setLoading(true);
      window.scrollTo(0, 0);

      const channelData = await youtubeService.getChannelDetails(id);
      setChannel(channelData);

      if (channelData) {
        const videosData = await youtubeService.getChannelVideos(id);
        setVideos(videosData.items);
        setNextPageToken(videosData.nextPageToken);
      }
      setLoading(false);
    };

    fetchChannelData();
  }, [id]);

  const loadMoreVideos = async () => {
    if (!id || !nextPageToken) return;
    const data = await youtubeService.getChannelVideos(id, nextPageToken);
    setVideos(prev => [...prev, ...data.items]);
    setNextPageToken(data.nextPageToken);
  };

  if (loading) {
    return (
      <div className={`p-4 md:p-6 ${sidebarOpen ? 'md:ml-60' : ''} flex justify-center items-center h-96 dark:text-white`}>
        Loading Channel...
      </div>
    );
  }

  if (!channel) {
     return <div className={`p-4 ${sidebarOpen ? 'md:ml-60' : ''} text-center dark:text-white`}>Channel not found</div>;
  }

  return (
    <div className={`pb-10 ${sidebarOpen ? 'md:ml-60' : ''} bg-white dark:bg-yt-black min-h-screen`}>
      {/* Banner */}
      <div className="w-full h-32 md:h-48 lg:h-64 bg-gray-200 dark:bg-[#181818] overflow-hidden">
        {channel.brandingSettings?.image?.bannerExternalUrl ? (
          <img 
            src={channel.brandingSettings.image.bannerExternalUrl} 
            alt="Banner" 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-500">
             No Banner Available
          </div>
        )}
      </div>

      {/* Channel Header */}
      <div className="px-4 md:px-12 py-6">
         <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Avatar */}
            <div className="w-20 h-20 md:w-32 md:h-32 rounded-full overflow-hidden flex-shrink-0">
               <img 
                 src={channel.snippet.thumbnails.medium.url} 
                 alt={channel.snippet.title} 
                 className="w-full h-full object-cover"
               />
            </div>

            {/* Info */}
            <div className="flex flex-col flex-1">
               <h1 className="text-2xl md:text-3xl font-bold text-black dark:text-white">{channel.snippet.title}</h1>
               <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2 text-gray-600 dark:text-gray-400 text-sm mt-2">
                  <span className="font-medium">{channel.snippet.customUrl}</span>
                  <span className="hidden md:inline">•</span>
                  <span>{formatViewCount(channel.statistics.subscriberCount)} subscribers</span>
                  <span className="hidden md:inline">•</span>
                  <span>{formatViewCount(channel.statistics.videoCount)} videos</span>
               </div>
               <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2 max-w-2xl">
                  {channel.snippet.description}
               </p>
               
               <div className="mt-4 flex items-center gap-4">
                  <button className="px-6 py-2 bg-black dark:bg-white text-white dark:text-black rounded-full font-medium hover:opacity-90 transition-opacity">
                     Subscribe
                  </button>
                  <button className="p-2 border border-gray-300 dark:border-gray-700 rounded-full hover:bg-gray-100 dark:hover:bg-[#272727] text-black dark:text-white">
                     <Bell size={20} />
                  </button>
               </div>
            </div>
         </div>
      </div>

      {/* Tabs */}
      <div className="px-4 md:px-12 border-b border-gray-200 dark:border-gray-800 sticky top-14 bg-white dark:bg-yt-black z-30">
         <div className="flex gap-8">
            <button 
               className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'videos' ? 'border-black dark:border-white text-black dark:text-white' : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white'}`}
               onClick={() => setActiveTab('videos')}
            >
               Videos
            </button>
            <button 
               className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'about' ? 'border-black dark:border-white text-black dark:text-white' : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white'}`}
               onClick={() => setActiveTab('about')}
            >
               About
            </button>
         </div>
      </div>

      {/* Content */}
      <div className="px-4 md:px-12 py-6">
         {activeTab === 'videos' ? (
            <>
               <h2 className="text-lg font-bold mb-4 dark:text-white">Latest Videos</h2>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-4">
                  {videos.map((video, idx) => (
                     <VideoCard key={`${video.id}-${idx}`} video={video} />
                  ))}
               </div>
               {nextPageToken && (
                  <div className="w-full flex justify-center mt-10">
                     <button 
                        onClick={loadMoreVideos}
                        className="px-6 py-2 bg-gray-100 dark:bg-[#272727] text-black dark:text-white rounded-full hover:bg-gray-200 dark:hover:bg-[#3f3f3f] font-medium transition-colors"
                     >
                        Load More
                     </button>
                  </div>
               )}
            </>
         ) : (
            <div className="max-w-4xl">
               <div className="mb-6">
                  <h3 className="text-lg font-bold mb-2 dark:text-white">Description</h3>
                  <p className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-300 leading-relaxed">
                     {channel.snippet.description || "No description available."}
                  </p>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-gray-200 dark:border-gray-800 pt-6">
                  <div>
                     <h3 className="text-lg font-bold mb-3 dark:text-white">Stats</h3>
                     <div className="space-y-3 text-sm text-gray-800 dark:text-gray-300">
                        <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                           <span>Joined</span>
                           <span>{new Date(channel.snippet.publishedAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                           <span>Views</span>
                           <span>{parseInt(channel.statistics.viewCount).toLocaleString()}</span>
                        </div>
                        {channel.snippet.country && (
                            <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                                <span>Country</span>
                                <span>{channel.snippet.country}</span>
                            </div>
                        )}
                     </div>
                  </div>
               </div>
            </div>
         )}
      </div>
    </div>
  );
};

export default ChannelDetail;