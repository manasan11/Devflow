import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { dashboardApi } from '../../api/dashboard';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#22c55e', '#eab308', '#ef4444', '#a855f7', '#64748b'];

const Analytics = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => dashboardApi.getAnalytics(),
    select: (res) => res.data.data,
  });

  if (isLoading) return <div className="space-y-6"><CardSkeleton /><CardSkeleton /></div>;

  const monthlyData = data?.monthlyProgress?.reverse().map((m) => ({
    name: `${m._id.month}/${m._id.year}`,
    total: m.total,
    completed: m.completed,
  })) || [];

  const productivityData = data?.productivity?.reverse().map((p) => ({
    date: p._id?.slice(5),
    actions: p.count,
  })) || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-surface-500 mt-1">Track your productivity and project metrics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold mb-4">Monthly Progress</h2>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-surface-200 dark:stroke-surface-700" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Bar dataKey="total" fill="#c7d2fe" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-surface-400 text-center py-8">No data available</p>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold mb-4">Daily Productivity</h2>
          {productivityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-surface-200 dark:stroke-surface-700" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Line type="monotone" dataKey="actions" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-surface-400 text-center py-8">No data available</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Analytics;
