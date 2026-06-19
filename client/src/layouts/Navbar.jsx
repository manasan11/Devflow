import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Bell, Sun, Moon, Search as SearchIcon } from 'lucide-react';
import { toggleTheme } from '../store/themeSlice';
import { notificationsApi } from '../api/notifications';
import { formatRelativeTime } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';

const Navbar = ({ onMenuClick }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode } = useSelector((state) => state.theme);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getAll({ limit: 5 }),
    select: (res) => res.data.data,
    refetchInterval: 30000,
  });

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-30 glass border-b border-surface-200 dark:border-surface-800">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <button onClick={onMenuClick} className="btn-ghost p-2 lg:hidden">
            <Menu className="w-5 h-5" />
          </button>

          <form onSubmit={handleSearch} className="hidden sm:block relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input
              type="text"
              placeholder="Search projects, tasks, users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 w-64 lg:w-80 h-9 text-sm"
            />
          </form>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch(toggleTheme())}
            className="btn-ghost p-2"
          >
            {mode === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="btn-ghost p-2 relative"
            >
              <Bell className="w-5 h-5" />
              {notifData?.unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {notifData.unread > 9 ? '9+' : notifData.unread}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 top-full mt-2 w-80 card p-2 shadow-xl max-h-96 overflow-y-auto"
                >
                  <div className="flex items-center justify-between px-3 py-2">
                    <h3 className="text-sm font-semibold">Notifications</h3>
                    <button
                      onClick={() => notificationsApi.markAsRead('all')}
                      className="text-xs text-primary-600 hover:text-primary-700"
                    >
                      Mark all read
                    </button>
                  </div>
                  {notifData?.notifications?.length > 0 ? (
                    notifData.notifications.map((n) => (
                      <button
                        key={n._id}
                        onClick={() => {
                          notificationsApi.markAsRead(n._id);
                          if (n.link) navigate(n.link);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors ${
                          !n.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''
                        }`}
                      >
                        <p className="font-medium text-surface-900 dark:text-surface-50 text-xs">
                          {n.title}
                        </p>
                        <p className="text-surface-500 text-xs mt-0.5">{n.message}</p>
                        <p className="text-surface-400 text-[10px] mt-1">
                          {formatRelativeTime(n.createdAt)}
                        </p>
                      </button>
                    ))
                  ) : (
                    <p className="text-sm text-surface-500 text-center py-6">
                      No notifications yet
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
