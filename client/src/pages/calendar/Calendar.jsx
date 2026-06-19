import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { tasksApi } from '../../api/tasks';
import { projectsApi } from '../../api/projects';
import { format } from 'date-fns';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import { TASK_PRIORITY } from '../../utils/constants';
import toast from 'react-hot-toast';

const Calendar = () => {
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showCreate, setShowCreate] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskProject, setTaskProject] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const { data } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => tasksApi.getAll({ limit: 200 }),
    select: (res) => res.data.data,
  });

  const { data: projectsData } = useQuery({
    queryKey: ['projects-list'],
    queryFn: () => projectsApi.getAll({ limit: 100 }),
    select: (res) => res.data.data,
  });

  const createTaskMutation = useMutation({
    mutationFn: (data) => tasksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task created');
      setShowCreate(false);
      setTaskTitle('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create task'),
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = format(currentDate, 'MMMM yyyy');

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const startPadding = Array.from({ length: firstDay }, (_, i) => i);

  const getTasksForDate = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return data?.tasks?.filter((t) => {
      if (!t.deadline) return false;
      return format(new Date(t.deadline), 'yyyy-MM-dd') === dateStr;
    }) || [];
  };

  const handleDayClick = (day) => {
    setSelectedDate(`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
    setShowCreate(true);
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskProject) return;
    createTaskMutation.mutate({
      title: taskTitle,
      project: taskProject,
      priority: taskPriority,
      deadline: selectedDate,
    });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Calendar</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentDate(new Date(year, month - 1))} className="btn-ghost p-2">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-lg font-semibold min-w-[180px] text-center">{monthName}</span>
          <button onClick={() => setCurrentDate(new Date(year, month + 1))} className="btn-ghost p-2">
            <ChevronRight className="w-5 h-5" />
          </button>
          <button onClick={() => setCurrentDate(new Date())} className="btn-secondary text-sm ml-2">Today</button>
        </div>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-7 gap-px mb-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-xs font-medium text-surface-500 py-2">{day}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-px">
          {startPadding.map((_, i) => <div key={`pad-${i}`} className="min-h-[100px] p-1" />)}

          {days.map((day) => {
            const tasks = getTasksForDate(day);
            const isToday = format(new Date(), 'yyyy-MM-dd') ===
              `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

            return (
              <div
                key={day}
                onClick={() => handleDayClick(day)}
                className={`min-h-[100px] p-1.5 rounded-lg border cursor-pointer transition-all ${
                  isToday
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10'
                    : 'border-transparent hover:bg-surface-50 dark:hover:bg-surface-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${isToday ? 'text-primary-600' : 'text-surface-600 dark:text-surface-400'}`}>
                    {day}
                  </span>
                  <Plus className="w-3 h-3 text-surface-300 opacity-0 group-hover:opacity-100" />
                </div>
                <div className="mt-1 space-y-0.5">
                  {tasks.slice(0, 3).map((task) => (
                    <div
                      key={task._id}
                      className="text-[10px] px-1.5 py-0.5 rounded truncate bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                      title={task.title}
                    >
                      {task.title}
                    </div>
                  ))}
                  {tasks.length > 3 && (
                    <div className="text-[10px] text-surface-400 px-1">+{tasks.length - 3} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title={`Create Task - ${selectedDate || ''}`} size="sm">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="label">Task Title</label>
            <input type="text" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className="input" placeholder="Enter task title" required />
          </div>
          <div>
            <label className="label">Project</label>
            <select value={taskProject} onChange={(e) => setTaskProject(e.target.value)} className="input" required>
              <option value="">Select project</option>
              {projectsData?.projects?.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)} className="input">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={createTaskMutation.isPending}>
              {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default Calendar;
