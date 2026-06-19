import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import {
  LayoutDashboard, FolderKanban, CheckSquare, MessageSquare,
  Calendar, Files, Search, ChartBar, Bot, Settings, Shield, LogOut,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Avatar from '../components/ui/Avatar';
import { useEffect } from 'react';

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/chat', icon: MessageSquare, label: 'Chat' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/files', icon: Files, label: 'Files' },
  { to: '/analytics', icon: ChartBar, label: 'Analytics' },
  { to: '/ai', icon: Bot, label: 'AI Assistant' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const sidebarVariants = {
  open: { x: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } },
  closed: { x: '-100%', transition: { type: 'spring', stiffness: 300, damping: 30 } },
};

const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    onClose();
  }, [location.pathname]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={open ? 'open' : 'closed'}
        variants={sidebarVariants}
        className="fixed lg:static inset-y-0 left-0 z-50 w-64
          bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-700
          lg:translate-x-0 flex flex-col shadow-2xl lg:shadow-none"
      >
        <div className="flex items-center justify-between p-4 border-b border-surface-200 dark:border-surface-700">
          <NavLink to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">D</span>
            </div>
            <span className="font-bold text-lg tracking-tight">DevFlow</span>
          </NavLink>
          <button onClick={onClose} className="btn-ghost p-1.5 lg:hidden hover:bg-surface-100 dark:hover:bg-surface-800 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5 scrollbar-hide">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 shadow-sm'
                    : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 hover:text-surface-900 dark:hover:text-surface-50'
                }`
              }
            >
              <link.icon className="w-5 h-5 flex-shrink-0" />
              {link.label}
            </NavLink>
          ))}

          <div className="pt-3 mt-3 border-t border-surface-200 dark:border-surface-700">
            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                      : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'
                  }`
                }
              >
                <Shield className="w-5 h-5" />
                Admin Panel
              </NavLink>
            )}
            <button
              onClick={logout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full text-left
                text-surface-600 dark:text-surface-400 hover:bg-red-50 dark:hover:bg-red-900/10 hover:text-red-600 dark:hover:text-red-400 transition-all duration-150"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-surface-200 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-800/50">
          <NavLink to="/profile" className="flex items-center gap-3 group">
            <Avatar src={user?.profilePicture} name={user?.fullName} size="md" className="ring-2 ring-surface-200 dark:ring-surface-700 group-hover:ring-primary-300 transition-all" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate group-hover:text-primary-600 transition-colors">{user?.fullName}</p>
              <p className="text-xs text-surface-400 truncate">@{user?.username}</p>
            </div>
          </NavLink>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
