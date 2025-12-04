import React from 'react';
import { Home, Compass, PlaySquare, Clock, ThumbsUp, User, Film, Flame, Gamepad2, Music2, Newspaper } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Link, useLocation } from 'react-router-dom';

const SidebarItem = ({ icon: Icon, label, path, isActive }: { icon: any, label: string, path: string, isActive: boolean }) => (
  <Link to={path} className={`flex items-center gap-4 p-2 px-3 rounded-xl hover:bg-gray-100 dark:hover:bg-yt-dark cursor-pointer mb-1 ${isActive ? 'bg-gray-100 dark:bg-yt-dark font-medium' : ''}`}>
    <Icon size={22} className={isActive ? 'text-black dark:text-white' : 'text-gray-600 dark:text-gray-300'} />
    <span className="text-sm truncate">{label}</span>
  </Link>
);

const Sidebar: React.FC = () => {
  const { sidebarOpen } = useAppContext();
  const location = useLocation();

  if (!sidebarOpen) return null;

  return (
    <aside className="fixed left-0 top-14 w-60 h-[calc(100vh-3.5rem)] bg-white dark:bg-yt-black text-black dark:text-white overflow-y-auto pb-4 px-3 custom-scrollbar z-40 hidden md:block">
      <div className="py-2 border-b border-gray-200 dark:border-gray-800">
        <SidebarItem icon={Home} label="Home" path="/" isActive={location.pathname === '/'} />
        <SidebarItem icon={Compass} label="Shorts" path="/shorts" isActive={location.pathname === '/shorts'} />
        <SidebarItem icon={PlaySquare} label="Subscriptions" path="/feed/subscriptions" isActive={location.pathname === '/feed/subscriptions'} />
      </div>
      
      <div className="py-2 border-b border-gray-200 dark:border-gray-800">
        <h3 className="px-3 py-2 text-base font-medium">You</h3>
        <SidebarItem icon={User} label="Your channel" path="/channel/me" isActive={false} />
        <SidebarItem icon={Clock} label="History" path="/feed/history" isActive={false} />
        <SidebarItem icon={Film} label="Your videos" path="/feed/my_videos" isActive={false} />
        <SidebarItem icon={ThumbsUp} label="Liked videos" path="/playlist?list=LL" isActive={false} />
      </div>

      <div className="py-2">
        <h3 className="px-3 py-2 text-base font-medium">Explore</h3>
        <SidebarItem icon={Flame} label="Trending" path="/feed/trending" isActive={false} />
        <SidebarItem icon={Music2} label="Music" path="/feed/music" isActive={false} />
        <SidebarItem icon={Gamepad2} label="Gaming" path="/feed/gaming" isActive={false} />
        <SidebarItem icon={Newspaper} label="News" path="/feed/news" isActive={false} />
      </div>
      
       <div className="px-3 py-4 text-xs text-gray-500 font-medium">
        <p>© 2024 Google LLC</p>
        <p className="mt-2">A React Clone Project</p>
      </div>
    </aside>
  );
};

export default Sidebar;