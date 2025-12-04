import React, { useState } from "react";
import { Menu, Search, Video, Bell, User, Mic, Sun, Moon } from "lucide-react";
import { useAppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const Header: React.FC = () => {
  const { toggleSidebar, setSearchQuery, isDarkMode, toggleTheme } =
    useAppContext();
  const [input, setInput] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      setSearchQuery(input);
      navigate(`/search?q=${encodeURIComponent(input)}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between h-14 px-4 bg-white dark:bg-yt-black text-black dark:text-white border-b border-transparent dark:border-gray-800">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-yt-dark"
        >
          <Menu size={20} />
        </button>
        <div
          className="flex items-center gap-1 cursor-pointer"
          onClick={() => navigate("/")}
        >
          <div className="relative flex items-center justify-center bg-red-600 rounded-lg p-1 w-8 h-6">
            <div className="border-t-4 border-b-4 border-l-[6px] border-transparent border-l-white ml-0.5"></div>
          </div>
          <span className="text-xl font-bold tracking-tighter hidden sm:block">
            SaintsTube
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSearch}
        className="flex items-center flex-1 max-w-[600px] ml-10 sm:ml-0"
      >
        <div className="flex items-center w-full">
          <input
            type="text"
            placeholder="Search"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 bg-transparent rounded-l-full focus:outline-none focus:border-blue-500 dark:bg-[#121212]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="px-5 py-2 border border-l-0 border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-yt-dark rounded-r-full hover:bg-gray-200 dark:hover:bg-[#3f3f3f]"
          >
            <Search size={20} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>
        <button
          type="button"
          className="ml-4 p-2.5 rounded-full bg-gray-100 dark:bg-[#181818] hover:bg-gray-200 dark:hover:bg-yt-dark hidden sm:block"
        >
          <Mic size={20} />
        </button>
      </form>

      <div className="flex items-center gap-2 sm:gap-4 ml-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-yt-dark hidden sm:block"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-yt-dark hidden sm:block">
          <Video size={20} />
        </button>
        <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-yt-dark">
          <Bell size={20} />
        </button>
        <button className="p-1 rounded-full bg-purple-600 text-white w-8 h-8 flex items-center justify-center text-sm font-medium">
          R
        </button>
      </div>
    </header>
  );
};

export default Header;
