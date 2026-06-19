import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Calendar, Clock, User, Trash2, Plus, MessageSquare,
  Play, Square, StopCircle, Timer,
} from 'lucide-react';
import { tasksApi } from '../../api/tasks';
import { timeTrackingApi } from '../../api/timeTracking';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { TASK_STATUS, TASK_PRIORITY } from '../../utils/constants';
import { formatDate, formatRelativeTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualEntry, setManualEntry] = useState({
    startTime: '', endTime: '', description: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['task', id],
    queryFn: () => tasksApi.getOne(id),
    select: (res) => res.data.data,
  });

  const { data: commentsData } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => tasksApi.getComments(id),
    select: (res) => res.data.data,
    enabled: !!id,
  });

  const { data: timeData, refetch: refetchTime } = useQuery({
    queryKey: ['time-entries', id],
    queryFn: () => timeTrackingApi.getEntries(id),
    select: (res) => res.data.data,
    enabled: !!id,
  });

  const addCommentMutation = useMutation({
    mutationFn: (text) => tasksApi.addComment(id, { text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      setComment('');
      toast.success('Comment added');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status) => tasksApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', id] });
      toast.success('Status updated');
    },
  });

  const startTimerMutation = useMutation({
    mutationFn: () => timeTrackingApi.startTimer(id),
    onSuccess: () => {
      setTimerRunning(true);
      setElapsed(0);
      toast.success('Timer started');
      refetchTime();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to start timer'),
  });

  const stopTimerMutation = useMutation({
    mutationFn: () => timeTrackingApi.stopTimer(id),
    onSuccess: () => {
      setTimerRunning(false);
      setElapsed(0);
      toast.success('Timer stopped');
      refetchTime();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to stop timer'),
  });

  const addManualEntryMutation = useMutation({
    mutationFn: (data) => timeTrackingApi.addManualEntry(id, data),
    onSuccess: () => {
      toast.success('Time entry added');
      setShowManualEntry(false);
      setManualEntry({ startTime: '', endTime: '', description: '' });
      refetchTime();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add entry'),
  });

  useEffect(() => {
    let interval;
    if (timerRunning) {
      interval = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  const formatDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatTotalTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  if (isLoading) return <CardSkeleton />;

  const task = data?.task;
  if (!task) return null;

  const priority = TASK_PRIORITY[task.priority] || TASK_PRIORITY.medium;
  const totalSeconds = (timeData?.totalTime || 0) + elapsed;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="btn-ghost">
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-bold">{task.title}</h1>
              <span className={`badge ${priority.color}`}>{task.priority}</span>
            </div>
            <p className="text-surface-600 dark:text-surface-400">{task.description || 'No description'}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm mb-6">
          <div className="flex items-center gap-2">
            <span className="text-surface-500">Status:</span>
            <select
              value={task.status}
              onChange={(e) => updateStatusMutation.mutate(e.target.value)}
              className="input py-1 px-2 w-auto text-sm"
            >
              {Object.entries(TASK_STATUS).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-surface-400" />
            <span>{task.assignedTo?.fullName || 'Unassigned'}</span>
          </div>
          {task.deadline && (
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-surface-400" />
              <span>{formatDate(task.deadline)}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-surface-400" />
            <span>{formatTotalTime(totalSeconds)} tracked</span>
          </div>
        </div>

        {(task.labels || []).length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {task.labels.map((label) => (
              <Badge key={label} variant="surface">{label}</Badge>
            ))}
          </div>
        )}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold flex items-center gap-2">
            <Timer className="w-4 h-4" />
            Time Tracking
          </h2>
          <div className="flex items-center gap-2">
            {timerRunning ? (
              <button onClick={() => stopTimerMutation.mutate()} className="btn-danger text-sm">
                <Square className="w-4 h-4" />
                Stop ({formatDuration(elapsed)})
              </button>
            ) : (
              <button onClick={() => startTimerMutation.mutate()} className="btn-primary text-sm">
                <Play className="w-4 h-4" />
                Start Timer
              </button>
            )}
            <button onClick={() => setShowManualEntry(true)} className="btn-secondary text-sm">
              <Plus className="w-4 h-4" />
              Manual Entry
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {timeData?.entries?.filter(e => e.endTime).reverse().slice(0, 5).map((entry, i) => (
            <div key={entry._id || i} className="flex items-center justify-between p-2 rounded-lg bg-surface-50 dark:bg-surface-800 text-sm">
              <div className="flex items-center gap-3">
                <Avatar src={entry.user?.profilePicture} name={entry.user?.fullName} size="sm" />
                <div>
                  <p className="text-xs text-surface-500">
                    {entry.startTime && formatDate(entry.startTime)}
                    {entry.description && <span className="ml-2">- {entry.description}</span>}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs">{formatDuration(entry.duration)}</span>
            </div>
          ))}
          {(timeData?.entries?.length || 0) === 0 && (
            <p className="text-sm text-surface-400 text-center py-4">No time entries yet</p>
          )}
        </div>
      </div>

      {showManualEntry && (
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Manual Time Entry</h3>
          <form onSubmit={(e) => {
            e.preventDefault();
            addManualEntryMutation.mutate(manualEntry);
          }} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Start Time</label>
              <input type="datetime-local" value={manualEntry.startTime}
                onChange={(e) => setManualEntry({ ...manualEntry, startTime: e.target.value })}
                className="input" required />
            </div>
            <div>
              <label className="label">End Time</label>
              <input type="datetime-local" value={manualEntry.endTime}
                onChange={(e) => setManualEntry({ ...manualEntry, endTime: e.target.value })}
                className="input" required />
            </div>
            <div>
              <label className="label">Description</label>
              <div className="flex gap-2">
                <input type="text" value={manualEntry.description}
                  onChange={(e) => setManualEntry({ ...manualEntry, description: e.target.value })}
                  className="input" placeholder="What did you work on?" />
                <button type="submit" className="btn-primary" disabled={addManualEntryMutation.isPending}>
                  Add
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Checklist</h2>
        </div>
        <div className="space-y-2">
          {(task.checklist || []).map((item, i) => (
            <label key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 cursor-pointer">
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => {
                  const updated = [...task.checklist];
                  updated[i].completed = !updated[i].completed;
                  tasksApi.updateChecklist(id, updated).then(() => {
                    queryClient.invalidateQueries({ queryKey: ['task', id] });
                  });
                }}
                className="rounded border-surface-300"
              />
              <span className={`text-sm ${item.completed ? 'line-through text-surface-400' : ''}`}>{item.text}</span>
            </label>
          ))}
          {(task.checklist || []).length === 0 && (
            <p className="text-sm text-surface-400 text-center py-4">No checklist items</p>
          )}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-4">Comments ({commentsData?.comments?.length || 0})</h2>
        <div className="flex gap-3 mb-6">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment..."
            className="input flex-1"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && comment.trim()) addCommentMutation.mutate(comment);
            }}
          />
          <button onClick={() => comment.trim() && addCommentMutation.mutate(comment)}
            disabled={!comment.trim()} className="btn-primary">
            <MessageSquare className="w-4 h-4" />
            Send
          </button>
        </div>
        <div className="space-y-4">
          {commentsData?.comments?.map((c) => (
            <div key={c._id} className="flex gap-3">
              <Avatar src={c.author?.profilePicture} name={c.author?.fullName} size="sm" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{c.author?.fullName}</span>
                  <span className="text-xs text-surface-400">{formatRelativeTime(c.createdAt)}</span>
                </div>
                <p className="text-sm text-surface-600 dark:text-surface-400 mt-1">{c.text}</p>
              </div>
            </div>
          ))}
          {(!commentsData?.comments || commentsData.comments.length === 0) && (
            <p className="text-sm text-surface-500 text-center py-4">No comments yet</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default TaskDetail;
