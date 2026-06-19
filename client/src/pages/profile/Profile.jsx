import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Camera, Save, Github, Linkedin, Globe } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { usersApi } from '../../api/users';
import { setUser } from '../../store/authSlice';
import Avatar from '../../components/ui/Avatar';
import { ProfileSkeleton } from '../../components/ui/LoadingSkeleton';
import toast from 'react-hot-toast';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      designation: user?.designation || '',
      company: user?.company || '',
      bio: user?.bio || '',
      skills: user?.skills?.join(', ') || '',
      'socialLinks.github': user?.socialLinks?.github || '',
      'socialLinks.linkedin': user?.socialLinks?.linkedin || '',
      'socialLinks.portfolio': user?.socialLinks?.portfolio || '',
    },
  });

  const handlePictureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('profilePicture', file);
      const { data } = await usersApi.updateProfilePicture(formData);
      dispatch(setUser(data.data.user));
      toast.success('Profile picture updated');
    } catch (error) {
      toast.error('Failed to upload picture');
    }
    setUploading(false);
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        skills: formData.skills.split(',').map((s) => s.trim()).filter(Boolean),
        socialLinks: {
          github: formData['socialLinks.github'],
          linkedin: formData['socialLinks.linkedin'],
          portfolio: formData['socialLinks.portfolio'],
        },
      };
      delete payload['socialLinks.github'];
      delete payload['socialLinks.linkedin'];
      delete payload['socialLinks.portfolio'];

      const { data } = await usersApi.updateProfile(payload);
      dispatch(setUser(data.data.user));
      toast.success('Profile updated');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (!user) return <ProfileSkeleton />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-6">
      <div className="card p-6">
        <div className="flex items-center gap-6 mb-6">
          <div className="relative group">
            <Avatar src={user.profilePicture} name={user.fullName} size="xl" />
            <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
              <Camera className="w-6 h-6 text-white" />
              <input type="file" accept="image/*" onChange={handlePictureUpload} className="hidden" />
            </label>
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold">{user.fullName}</h1>
            <p className="text-surface-500">@{user.username}</p>
            <p className="text-sm text-surface-400 mt-1">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input {...register('fullName')} className="input" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input {...register('phone')} className="input" placeholder="+1 (555) 123-4567" />
            </div>
            <div>
              <label className="label">Designation</label>
              <input {...register('designation')} className="input" placeholder="Senior Developer" />
            </div>
            <div>
              <label className="label">Company</label>
              <input {...register('company')} className="input" placeholder="Acme Inc." />
            </div>
          </div>

          <div>
            <label className="label">Bio</label>
            <textarea {...register('bio')} className="input min-h-[100px]" placeholder="Tell us about yourself..." />
          </div>

          <div>
            <label className="label">Skills (comma separated)</label>
            <input {...register('skills')} className="input" placeholder="React, Node.js, TypeScript" />
          </div>

          <div>
            <label className="label font-medium">Social Links</label>
            <div className="space-y-3 mt-2">
              <div className="flex items-center gap-3">
                <Github className="w-5 h-5 text-surface-400" />
                <input {...register('socialLinks.github')} className="input" placeholder="https://github.com/username" />
              </div>
              <div className="flex items-center gap-3">
                <Linkedin className="w-5 h-5 text-surface-400" />
                <input {...register('socialLinks.linkedin')} className="input" placeholder="https://linkedin.com/in/username" />
              </div>
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-surface-400" />
                <input {...register('socialLinks.portfolio')} className="input" placeholder="https://portfolio.dev" />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary">
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </form>
      </div>
    </motion.div>
  );
};

export default Profile;
