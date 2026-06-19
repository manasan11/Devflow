import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { Plus, Calendar, User, Clock, MoreHorizontal, GripVertical } from 'lucide-react';
import { tasksApi } from '../api/tasks';
import Badge from './ui/Badge';
import Avatar from './ui/Avatar';
import Modal from './ui/Modal';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/helpers';

const COLUMNS = [
  { id: 'todo', title: 'To Do', color: 'bg-surface-400', wipLimit: 0 },
  { id: 'in_progress', title: 'In Progress', color: 'bg-blue-500', wipLimit: 5 },
  { id: 'review', title: 'Review', color: 'bg-yellow-500', wipLimit: 3 },
  { id: 'testing', title: 'Testing', color: 'bg-purple-500', wipLimit: 3 },
  { id: 'completed', title: 'Completed', color: 'bg-green-500', wipLimit: 0 },
  { id: 'blocked', title: 'Blocked', color: 'bg-red-500', wipLimit: 0 },
];

const PRIORITY_STYLES = {
  urgent: 'border-l-2 border-l-red-500',
  high: 'border-l-2 border-l-orange-500',
  medium: 'border-l-2 border-l-yellow-500',
  low: 'border-l-2 border-l-green-500',
};

const KanbanBoard = ({ projectId }) => {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createColumn, setCreateColumn] = useState('todo');

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', { projectId }],
    queryFn: () => tasksApi.getAll({ projectId, limit: 200 }),
    select: (res) => res.data.data,
    enabled: !!projectId,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => tasksApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', { projectId }] });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update task'),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const tasks = data?.tasks || [];
  const columnTasks = COLUMNS.reduce((acc, col) => {
    acc[col.id] = tasks.filter((t) => t.status === col.id).sort((a, b) => a.order - b.order);
    return acc;
  }, {});

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeTask = tasks.find((t) => t._id === active.id);
    if (!activeTask) return;

    let targetColumn = over.data.current?.column;
    if (!targetColumn) {
      const overTask = tasks.find((t) => t._id === over.id);
      targetColumn = overTask?.status;
    }
    if (!targetColumn) return;

    const column = COLUMNS.find((c) => c.id === targetColumn);
    const columnCount = columnTasks[targetColumn]?.length || 0;

    if (column?.wipLimit > 0 && columnCount >= column.wipLimit && activeTask.status !== targetColumn) {
      toast.error(`WIP limit reached: ${column.title} (max ${column.wipLimit})`);
      return;
    }

    if (activeTask.status !== targetColumn) {
      updateStatusMutation.mutate({ id: activeTask._id, status: targetColumn });
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const form = e.target;
    const title = form.title.value.trim();
    if (!title) return;

    try {
      await tasksApi.create({ title, project: projectId, status: createColumn });
      queryClient.invalidateQueries({ queryKey: ['tasks', { projectId }] });
      setShowCreate(false);
      toast.success('Task created');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Kanban Board</h2>
        <div className="flex gap-2">
          {COLUMNS.map((col) => (
            <button
              key={col.id}
              onClick={() => { setCreateColumn(col.id); setShowCreate(true); }}
              className="btn-ghost p-1.5 text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              {col.title}
            </button>
          ))}
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide" style={{ minHeight: '400px' }}>
          {COLUMNS.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={columnTasks[column.id] || []}
              projectId={projectId}
            />
          ))}
        </div>

        <DragOverlay>
          {activeId ? (
            <TaskCard task={tasks.find((t) => t._id === activeId)} isDragOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title={`New Task (${COLUMNS.find(c => c.id === createColumn)?.title})`} size="sm">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="label">Task Title</label>
            <input name="title" className="input" placeholder="Enter task title" autoFocus required />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

const KanbanColumn = ({ column, tasks, projectId }) => {
  const taskIds = tasks.map((t) => t._id);
  const atLimit = column.wipLimit > 0 && tasks.length >= column.wipLimit;

  return (
    <div className={`flex-shrink-0 w-72 bg-surface-50/50 dark:bg-surface-900/50 rounded-xl border ${
      atLimit ? 'border-orange-300 dark:border-orange-800' : 'border-surface-200 dark:border-surface-700'
    }`}>
      <div className="flex items-center justify-between px-3 py-3 border-b border-surface-200 dark:border-surface-700">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${column.color}`} />
          <h3 className="text-sm font-semibold">{column.title}</h3>
          <span className={`text-xs ml-1 ${
            atLimit ? 'text-orange-600 dark:text-orange-400 font-medium' : 'text-surface-400'
          }`}>
            {tasks.length}{column.wipLimit > 0 ? `/${column.wipLimit}` : ''}
          </span>
        </div>
      </div>

      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="p-2 space-y-2 min-h-[200px]">
          {tasks.map((task) => (
            <SortableTaskCard key={task._id} task={task} projectId={projectId} />
          ))}
          {tasks.length === 0 && (
            <div className="flex items-center justify-center h-24 text-xs text-surface-400 border-2 border-dashed border-surface-200 dark:border-surface-700 rounded-lg">
              Drop tasks here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
};

const SortableTaskCard = ({ task, projectId }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
    data: { column: task.status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} className={`card p-3 cursor-grab active:cursor-grabbing ${PRIORITY_STYLES[task.priority] || ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-1">
            <button {...listeners} className="text-surface-300 hover:text-surface-500 flex-shrink-0">
              <GripVertical className="w-3.5 h-3.5" />
            </button>
            <p className="text-sm font-medium truncate">{task.title}</p>
          </div>
          {task.description && (
            <p className="text-xs text-surface-500 mt-1 line-clamp-2">{task.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-100 dark:border-surface-700">
        <div className="flex items-center gap-2">
          {task.assignedTo && (
            <Avatar src={task.assignedTo.profilePicture} name={task.assignedTo.fullName} size="sm" />
          )}
          {task.deadline && (
            <div className="flex items-center gap-1 text-[10px] text-surface-400">
              <Calendar className="w-3 h-3" />
              {formatDate(task.deadline)}
            </div>
          )}
        </div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
          task.priority === 'urgent' ? 'bg-red-100 text-red-700' :
          task.priority === 'high' ? 'bg-orange-100 text-orange-700' :
          task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
          'bg-green-100 text-green-700'
        }`}>
          {task.priority}
        </span>
      </div>
    </div>
  );
};

const TaskCard = ({ task, isDragOverlay }) => {
  if (!task) return null;
  return (
    <div className={`card p-3 w-72 ${PRIORITY_STYLES[task.priority] || ''} shadow-xl ${isDragOverlay ? 'rotate-3' : ''}`}>
      <p className="text-sm font-medium truncate">{task.title}</p>
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-100 dark:border-surface-700">
        {task.assignedTo && (
          <Avatar src={task.assignedTo.profilePicture} name={task.assignedTo.fullName} size="sm" />
        )}
        <span className="text-[10px] font-medium">{task.priority}</span>
      </div>
    </div>
  );
};

export default KanbanBoard;
