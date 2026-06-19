import { useState } from 'react';
import { useParams, Route, Routes, NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Info, Users, CheckSquare, Files, MessageSquare, Activity, Settings,
  Calendar, ArrowLeft, Edit3, Trash2, Plus,
} from 'lucide-react';
import { projectsApi } from '../../api/projects';
import { useDeleteProject } from '../../hooks/useProjects';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import ProjectTasks from './ProjectTasks';
import ProjectFilesTab from './ProjectFilesTab';
import ProjectChat from './ProjectChat';
import ProjectActivity from './ProjectActivity';
import { PROJECT_STATUS } from '../../utils/constants';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';

const tabs = [
  { path: '', label: 'Overview', icon: Info },
  { path: 'tasks', label: 'Tasks', icon: CheckSquare },
  { path: 'members', label: 'Members', icon: Users },
  { path: 'files', label: 'Files', icon: Files },
  { path: 'chat', label: 'Chat', icon: MessageSquare },
  { path: 'activity', label: 'Activity', icon: Activity },
  { path: 'settings', label: 'Settings', icon: Settings },
];

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showDelete, setShowDelete] = useState(false);
  const deleteProject = useDeleteProject();

  const { data, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.getOne(id),
    select: (res) => res.data.data,
  });

  const handleDelete = async () => {
    await deleteProject.mutateAsync(id);
    navigate('/projects');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  const project = data?.project;
  if (!project) return null;

  const status = PROJECT_STATUS[project.status] || PROJECT_STATUS.planning;
  const taskStats = data?.taskStats || [];

  const stats = taskStats.reduce((acc, s) => {
    acc[s._id] = s.count;
    return acc;
  }, {});

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/projects')} className="btn-ghost p-1">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold">{project.name}</h1>
                <Badge variant={
                  project.status === 'active' ? 'success' :
                  project.status === 'completed' ? 'success' :
                  project.status === 'on_hold' ? 'warning' : 'primary'
                }>{status.label}</Badge>
              </div>
              <p className="text-sm text-surface-500 mt-1">{project.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-ghost p-2"><Edit3 className="w-4 h-4" /></button>
            <button onClick={() => setShowDelete(true)} className="btn-ghost p-2 text-red-500"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>

        {project.deadline && (
          <p className="text-sm text-surface-500 mb-4">
            <Calendar className="w-4 h-4 inline mr-1" />
            Due {formatDate(project.deadline)}
          </p>
        )}

        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-surface-500">Priority:</span>
            <span className={`capitalize font-medium ${project.priority === 'urgent' ? 'text-red-500' : project.priority === 'high' ? 'text-orange-500' : ''}`}>
              {project.priority}
            </span>
          </div>
          {(project.techStack || []).map((tech) => (
            <Badge key={tech} variant="surface">{tech}</Badge>
          ))}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.path === ''}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'
              }`
            }
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </NavLink>
        ))}
      </div>

      <Routes>
        <Route index element={<Overview project={project} stats={stats} />} />
        <Route path="tasks" element={<ProjectTasks projectId={id} />} />
          <Route path="members" element={<MembersList project={project} projectId={id} />} />
          <Route path="files" element={<ProjectFilesTab projectId={id} />} />
          <Route path="chat" element={<ProjectChat projectId={id} />} />
          <Route path="activity" element={<ProjectActivity projectId={id} />} />
          <Route path="settings" element={<div className="card p-6"><p className="text-surface-500">Settings</p></div>} />
      </Routes>

      <Modal isOpen={showDelete} onClose={() => setShowDelete(false)} title="Delete Project" size="sm">
        <p className="text-surface-600 mb-4">Are you sure you want to delete this project? This action cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setShowDelete(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </motion.div>
  );
};

const Overview = ({ project, stats }) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div className="lg:col-span-2 card p-6">
      <h2 className="font-semibold mb-4">Task Overview</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'To Do', value: stats.todo || 0, color: 'bg-surface-400' },
          { label: 'In Progress', value: stats.in_progress || 0, color: 'bg-blue-500' },
          { label: 'Review', value: stats.review || 0, color: 'bg-yellow-500' },
          { label: 'Completed', value: stats.completed || 0, color: 'bg-green-500' },
        ].map((s) => (
          <div key={s.label} className="text-center p-4 rounded-lg bg-surface-50 dark:bg-surface-800">
            <p className={`text-2xl font-bold ${s.color} bg-clip-text text-transparent`}>{s.value}</p>
            <p className="text-sm text-surface-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
    <div className="card p-6">
      <h2 className="font-semibold mb-4">Project Info</h2>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-surface-500">Created</span>
          <span>{formatDate(project.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-surface-500">Members</span>
          <span>{project.members?.length || 0}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-surface-500">Category</span>
          <span>{project.category || 'N/A'}</span>
        </div>
        {project.githubRepo && (
          <a href={project.githubRepo} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline block">
            GitHub Repository
          </a>
        )}
      </div>
    </div>
  </div>
);

const MembersList = ({ project, projectId }) => {
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('developer');
  const [sending, setSending] = useState(false);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setSending(true);
    try {
      await projectsApi.addMember(projectId, { email: inviteEmail, role: inviteRole });
      toast.success('Member added!');
      setShowInvite(false);
      setInviteEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    }
    setSending(false);
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Members ({project.members?.length || 0})</h2>
        <button onClick={() => setShowInvite(true)} className="btn-primary text-sm">
          <Plus className="w-4 h-4" />
          Invite
        </button>
      </div>
      <div className="space-y-3">
        {project.members?.map((member) => (
          <div key={member.user?._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800">
            <div className="flex items-center gap-3">
              <Avatar src={member.user?.profilePicture} name={member.user?.fullName} />
              <div>
                <p className="text-sm font-medium">{member.user?.fullName}</p>
                <p className="text-xs text-surface-500">@{member.user?.username}</p>
              </div>
            </div>
            <Badge variant="surface" className="capitalize">{member.role}</Badge>
          </div>
        ))}
      </div>

      <Modal isOpen={showInvite} onClose={() => setShowInvite(false)} title="Add Member" size="sm">
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="input" placeholder="colleague@company.com" required />
          </div>
          <div>
            <label className="label">Role</label>
            <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="input">
              <option value="developer">Developer</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="tester">Tester</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowInvite(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={sending}>{sending ? 'Adding...' : 'Add Member'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectDetail;
