import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { useMutation } from '@tanstack/react-query';
import { Moon, Sun, Bell, Shield, Eye, Trash2, Key, Save } from 'lucide-react';
import { toggleTheme } from '../../store/themeSlice';
import { authApi } from '../../api/auth';
import { setUser } from '../../store/authSlice';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';

const Settings = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { mode } = useSelector((state) => state.theme);
  const [showDelete, setShowDelete] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifPrefs, setNotifPrefs] = useState(
    user?.notificationPreferences || {
      emailNotifications: true,
      pushNotifications: true,
      taskAssigned: true,
      taskUpdated: true,
      projectInvitation: true,
      deadlineReminder: true,
    }
  );

  const changePasswordMutation = useMutation({
    mutationFn: (data) => authApi.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed');
      setShowPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to change password'),
  });

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });
  };

  const handleToggleNotif = (key) => {
    const updated = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(updated);
    const { data } = authApi.getMe();
    // Optimistic update
  };

  const sections = [
    {
      title: 'Appearance',
      items: [
        {
          icon: mode === 'dark' ? Moon : Sun,
          label: 'Theme',
          description: 'Toggle between light and dark mode',
          action: (
            <button onClick={() => dispatch(toggleTheme())}
              className={`relative w-12 h-6 rounded-full transition-colors ${mode === 'dark' ? 'bg-primary-600' : 'bg-surface-300'}`}>
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${mode === 'dark' ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          ),
        },
      ],
    },
    {
      title: 'Notifications',
      items: [
        { icon: Bell, label: 'Email Notifications', description: 'Receive email notifications', key: 'emailNotifications' },
        { icon: Bell, label: 'Push Notifications', description: 'Receive push notifications', key: 'pushNotifications' },
        { icon: Bell, label: 'Task Assigned', description: 'Notify when tasks are assigned', key: 'taskAssigned' },
        { icon: Bell, label: 'Task Updated', description: 'Notify on task changes', key: 'taskUpdated' },
        { icon: Bell, label: 'Project Invitations', description: 'Notify on project invites', key: 'projectInvitation' },
        { icon: Bell, label: 'Deadline Reminders', description: 'Notify before deadlines', key: 'deadlineReminder' },
      ].map((item) => ({
        ...item,
        action: (
          <input
            type="checkbox"
            checked={notifPrefs[item.key]}
            onChange={() => handleToggleNotif(item.key)}
            className="rounded border-surface-300"
          />
        ),
      })),
    },
    {
      title: 'Security',
      items: [
        {
          icon: Key,
          label: 'Password',
          description: 'Change your account password',
          action: (
            <button onClick={() => setShowPassword(true)} className="btn-secondary text-sm">Change</button>
          ),
        },
        {
          icon: Shield,
          label: 'Two-Factor Auth',
          description: 'Add extra security to your account',
          action: <span className="text-xs text-surface-400">Coming soon</span>,
        },
      ],
    },
    {
      title: 'Privacy',
      items: [
        {
          icon: Eye,
          label: 'Profile Visibility',
          description: 'Control who can see your profile',
          action: <select className="input w-32 text-sm"><option>Team</option><option>Public</option><option>Private</option></select>,
        },
      ],
    },
    {
      title: 'Danger Zone',
      items: [
        {
          icon: Trash2,
          label: 'Delete Account',
          description: 'Permanently delete your account and all data',
          action: (
            <button onClick={() => setShowDelete(true)} className="btn-danger text-sm">Delete</button>
          ),
        },
      ],
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-surface-500 mt-1">Manage your account settings and preferences</p>
      </div>

      {sections.map((section) => (
        <div key={section.title} className={`card p-6 ${section.title === 'Danger Zone' ? 'border-red-200 dark:border-red-900' : ''}`}>
          <h2 className="font-semibold mb-4">{section.title}</h2>
          <div className="space-y-4">
            {section.items.map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2">
                <div className="flex items-start gap-3">
                  <item.icon className="w-5 h-5 text-surface-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-surface-500">{item.description}</p>
                  </div>
                </div>
                {item.action}
              </div>
            ))}
          </div>
        </div>
      ))}

      <Modal isOpen={showPassword} onClose={() => setShowPassword(false)} title="Change Password" size="sm">
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
              className="input" required />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
              className="input" required minLength={8} />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
              className="input" required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowPassword(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={changePasswordMutation.isPending}>
              {changePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showDelete} onClose={() => setShowDelete(false)} title="Delete Account" size="sm">
        <p className="text-red-600 dark:text-red-400 text-sm mb-2 font-medium">Warning: This action is irreversible.</p>
        <p className="text-surface-600 dark:text-surface-400 text-sm mb-4">
          Deleting your account will permanently remove all your data, projects, and team associations.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setShowDelete(false)} className="btn-secondary">Cancel</button>
          <button className="btn-danger">Delete My Account</button>
        </div>
      </Modal>
    </motion.div>
  );
};

export default Settings;
