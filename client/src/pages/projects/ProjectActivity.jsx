import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Activity, RefreshCw } from 'lucide-react';
import API from '../../api/axios';
import Avatar from '../../components/ui/Avatar';
import { formatRelativeTime } from '../../utils/helpers';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';

const ProjectActivity = ({ projectId }) => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['activity', projectId, page],
    queryFn: () => API.get(`/activity/${projectId}`, { params: { page, limit: 20 } }),
    select: (res) => res.data.data,
    enabled: !!projectId,
  });

  const logs = data?.activities || [];

  if (isLoading) return <CardSkeleton />;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Activity Log</h2>
        {data?.pages > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-ghost text-xs px-2 py-1"
            >
              Previous
            </button>
            <span className="text-xs text-surface-400">Page {page} of {data.pages}</span>
            <button
              onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
              disabled={page === data.pages}
              className="btn-ghost text-xs px-2 py-1"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div className="space-y-1">
        {logs.length > 0 ? (
          logs.map((log, i) => (
            <motion.div
              key={log._id || i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.02 }}
              className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800"
            >
              <Avatar src={log.user?.profilePicture} name={log.user?.fullName} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium">{log.user?.fullName || 'Someone'}</span>
                  {' '}{log.action}{' '}
                  <span className="text-surface-500">{log.entity}</span>
                </p>
                {log.details?.title && (
                  <p className="text-xs text-surface-400">"{log.details.title}"</p>
                )}
                <p className="text-[10px] text-surface-400 mt-0.5">
                  {formatRelativeTime(log.createdAt)}
                </p>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="flex flex-col items-center py-12 text-surface-400">
            <Activity className="w-8 h-8 mb-2" />
            <p className="text-sm">No activity recorded yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectActivity;
