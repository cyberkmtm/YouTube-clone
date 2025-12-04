import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Search from './pages/Search';
import VideoDetails from './pages/VideoDetails';
import ChannelDetail from './pages/ChannelDetail';

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-white dark:bg-yt-black text-black dark:text-white">
          <Header />
          <div className="flex flex-1 relative">
            <Sidebar />
            <main className="flex-1 w-full overflow-x-hidden">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<Search />} />
                <Route path="/video/:id" element={<VideoDetails />} />
                <Route path="/channel/:id" element={<ChannelDetail />} />
                {/* Fallback for other routes */}
                <Route path="*" element={<Home />} />
              </Routes>
            </main>
          </div>
        </div>
      </Router>
    </AppProvider>
  );
};

export default App;