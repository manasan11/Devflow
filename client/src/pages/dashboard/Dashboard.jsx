import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FolderKanban, CheckSquare, Clock, AlertTriangle, Plus,
  Activity, Calendar, TrendingUp,
} from 'lucide-react';
import { dashboardApi } from '../../api/dashboard';
import { useSelector } from 'react-redux';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { formatDate, formatRelativeTime, truncate } from '../../utils/helpers';
import { TASK_STATUS, TASK_PRIORITY, PROJECT_STATUS } from '../../utils/constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.getDashboard(),
    select: (res) => res.data.data,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Total Projects', value: data?.projects?.length || 0, icon: FolderKanban, color: 'bg-primary-500' },
    { label: 'Completed Tasks', value: data?.completedTasks || 0, icon: CheckSquare, color: 'bg-green-500' },
    { label: 'Pending Tasks', value: data?.pendingTasks || 0, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Completion Rate', value: `${data?.completionRate || 0}%`, icon: TrendingUp, color: 'bg-violet-500' },
  ];

  const weeklyData = data?.weeklyProductivity?.map((w) => ({
    date: w._id?.slice(5) || w._id,
    completed: w.completed,
    total: w.total,
  })) || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back, {user?.fullName?.split(' ')[0] || 'User'}
        </h1>
        <p className="text-surface-500 mt-1">Here's what's happening with your projects.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-surface-500">{stat.label}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Recent Projects</h2>
          <div className="space-y-3">
            {data?.projects?.slice(0, 4).map((project) => {
              const status = PROJECT_STATUS[project.status] || PROJECT_STATUS.planning;
              return (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <FolderKanban className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{project.name}</p>
                      <p className="text-xs text-surface-500">{truncate(project.description, 50)}</p>
                    </div>
                  </div>
                  <Badge variant={status.color === 'badge-success' ? 'success' : 'primary'}>
                    {status.label}
                  </Badge>
                </Link>
              );
            })}
            {(data?.projects?.length || 0) === 0 && (
              <p className="text-sm text-surface-500 text-center py-4">No projects yet</p>
            )}
          </div>
          <Link to="/projects" className="btn-ghost w-full mt-2 text-primary-600">
            View all projects
          </Link>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-4">Upcoming Deadlines</h2>
          <div className="space-y-3">
            {data?.upcomingDeadlines?.slice(0, 5).map((task) => (
              <Link
                key={task._id}
                to={`/projects/${task.project?._id}/tasks/${task._id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  <div>
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-surface-500">{task.project?.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-medium ${new Date(task.deadline) < new Date() ? 'text-red-500' : 'text-surface-500'}`}>
                    {formatDate(task.deadline)}
                  </p>
                </div>
              </Link>
            ))}
            {(data?.upcomingDeadlines?.length || 0) === 0 && (
              <p className="text-sm text-surface-500 text-center py-4">No upcoming deadlines</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Weekly Productivity</h2>
          {weeklyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-surface-200 dark:stroke-surface-700" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total" fill="#c7d2fe" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-surface-500 text-center py-8">No data this week</p>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {data?.recentActivities?.map((activity) => (
              <div key={activity._id} className="flex items-start gap-3 p-2">
                <div className="w-2 h-2 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm">{activity.action}</p>
                  <p className="text-xs text-surface-500">{activity.entity} • {formatRelativeTime(activity.createdAt)}</p>
                </div>
              </div>
            ))}
            {(data?.recentActivities?.length || 0) === 0 && (
              <p className="text-sm text-surface-500 text-center py-4">No recent activity</p>
            )}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Today's Tasks</h2>
          <Link to="/tasks" className="btn-ghost text-sm text-primary-600">View all</Link>
        </div>
        <div className="space-y-2">
          {data?.todayTasks?.map((task) => {
            const priority = TASK_PRIORITY[task.priority] || TASK_PRIORITY.medium;
            return (
              <div key={task._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="rounded border-surface-300" />
                  <span className="text-sm">{task.title}</span>
                </div>
                <span className={`badge ${priority.color}`}>{task.priority}</span>
              </div>
            );
          })}
          {(data?.todayTasks?.length || 0) === 0 && (
            <p className="text-sm text-surface-500 text-center py-4">No tasks for today</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
