import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import { tasksApi } from '../../api/tasks';
import { projectsApi } from '../../api/projects';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import { TASK_STATUS, TASK_PRIORITY } from '../../utils/constants';
import { formatDate, truncate } from '../../utils/helpers';
import { useSelector } from 'react-redux';

const Tasks = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [project, setProject] = useState('');

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getAll({ limit: 100 }),
    select: (res) => res.data.data,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', { search, status, projectId: project }],
    queryFn: () => tasksApi.getAll({ search, status, projectId: project }),
    select: (res) => res.data.data,
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-surface-500 mt-1">Manage and track your tasks</p>
        </div>
        <Link to="/projects" className="btn-primary">
          <Plus className="w-4 h-4" />
          New Task
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-36">
          <option value="">All Status</option>
          {Object.entries(TASK_STATUS).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
        <select value={project} onChange={(e) => setProject(e.target.value)} className="input w-44">
          <option value="">All Projects</option>
          {projectsData?.projects?.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : data?.tasks?.length > 0 ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Task</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Project</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Priority</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Assignee</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Deadline</th>
                </tr>
              </thead>
              <tbody>
                {data.tasks.map((task) => {
                  const priority = TASK_PRIORITY[task.priority] || TASK_PRIORITY.medium;
                  const tStatus = TASK_STATUS[task.status] || TASK_STATUS.todo;
                  return (
                    <motion.tr
                      key={task._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-surface-100 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <Link to={`/tasks/${task._id}`} className="text-sm font-medium hover:text-primary-600">
                          {task.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-surface-500">{task.project?.name || 'N/A'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${priority.color}`}>{task.priority}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={
                          task.status === 'completed' ? 'success' :
                          task.status === 'in_progress' ? 'info' :
                          task.status === 'blocked' ? 'danger' : 'surface'
                        }>{tStatus.label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar src={task.assignedTo?.profilePicture} name={task.assignedTo?.fullName} size="sm" />
                          <span className="text-sm">{task.assignedTo?.fullName || 'Unassigned'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-500">
                        {task.deadline ? formatDate(task.deadline) : '-'}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No tasks found"
          description="Tasks will appear here once they're created in your projects."
        />
      )}
    </motion.div>
  );
};

export default Tasks;
