import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, Search, Filter } from 'lucide-react';
import { projectsApi } from '../../api/projects';
import { useCreateProject } from '../../hooks/useProjects';
import { useForm } from 'react-hook-form';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import { PROJECT_STATUS } from '../../utils/constants';
import { formatDate, truncate } from '../../utils/helpers';

const Projects = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const createProject = useCreateProject();
  const { register, handleSubmit, reset } = useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['projects', { search, status }],
    queryFn: () => projectsApi.getAll({ search, status }),
    select: (res) => res.data.data,
  });

  const onSubmit = async (formData) => {
    await createProject.mutateAsync(formData);
    setShowCreate(false);
    reset();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-surface-500 mt-1">Manage your development projects</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-40">
          <option value="">All Status</option>
          {Object.entries(PROJECT_STATUS).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : data?.projects?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.projects.map((project, i) => {
            const pStatus = PROJECT_STATUS[project.status] || PROJECT_STATUS.planning;
            return (
              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/projects/${project._id}`} className="card-hover block p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <FolderKanban className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    <Badge variant={
                      project.status === 'active' ? 'success' :
                      project.status === 'completed' ? 'success' :
                      project.status === 'on_hold' ? 'warning' : 'primary'
                    }>
                      {pStatus.label}
                    </Badge>
                  </div>
                  <h3 className="font-semibold mb-1">{project.name}</h3>
                  <p className="text-sm text-surface-500 mb-4">{truncate(project.description, 80)}</p>
                  {project.deadline && (
                    <p className="text-xs text-surface-400 mb-3">Due {formatDate(project.deadline)}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {project.members?.slice(0, 4).map((member) => (
                        <Avatar
                          key={member.user?._id}
                          src={member.user?.profilePicture}
                          name={member.user?.fullName}
                          size="sm"
                          className="border-2 border-white dark:border-surface-800"
                        />
                      ))}
                      {(project.members?.length || 0) > 4 && (
                        <div className="w-8 h-8 rounded-full bg-surface-200 dark:bg-surface-700 flex items-center justify-center text-xs font-medium border-2 border-white dark:border-surface-800">
                          +{project.members.length - 4}
                        </div>
                      )}
                    </div>
                    <span className={`text-xs font-medium capitalize ${project.priority === 'urgent' ? 'text-red-500' : project.priority === 'high' ? 'text-orange-500' : 'text-surface-400'}`}>
                      {project.priority}
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to start collaborating with your team."
          action={
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Create Project
            </button>
          }
        />
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Project">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Project Name</label>
            <input {...register('name', { required: true })} className="input" placeholder="My Awesome Project" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} className="input min-h-[100px]" placeholder="Describe your project..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Priority</label>
              <select {...register('priority')} className="input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="label">Deadline</label>
              <input type="date" {...register('deadline')} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Tech Stack (comma separated)</label>
            <input {...register('techStack')} className="input" placeholder="React, Node.js, MongoDB" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={createProject.isPending}>
              {createProject.isPending ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default Projects;
