import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Upload, Search, File, Image, FileText, Archive, Trash2, Download } from 'lucide-react';
import { filesApi } from '../../api/files';
import { projectsApi } from '../../api/projects';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import Avatar from '../../components/ui/Avatar';
import { formatRelativeTime, getFileSize } from '../../utils/helpers';
import toast from 'react-hot-toast';

const Files = () => {
  const [project, setProject] = useState('');
  const [search, setSearch] = useState('');

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getAll({ limit: 100 }),
    select: (res) => res.data.data,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['files', project, search],
    queryFn: () => filesApi.getFiles(project, { search }),
    select: (res) => res.data.data,
    enabled: !!project,
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Files</h1>
          <p className="text-surface-500 mt-1">Manage project files and documents</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <select value={project} onChange={(e) => setProject(e.target.value)} className="input w-48">
          <option value="">Select a project</option>
          {projectsData?.projects?.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      {!project ? (
        <EmptyState icon={File} title="Select a project" description="Choose a project to view its files" />
      ) : isLoading ? (
        <CardSkeleton />
      ) : data?.files?.length > 0 ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Size</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Uploaded By</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-surface-500 uppercase">Date</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-surface-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.files.map((file) => (
                  <tr key={file._id} className="border-b border-surface-100 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {file.type?.startsWith('image/') ? <Image className="w-5 h-5 text-primary-500" /> :
                         file.type?.includes('pdf') ? <FileText className="w-5 h-5 text-red-500" /> :
                         file.type?.includes('zip') ? <Archive className="w-5 h-5 text-amber-500" /> :
                         <File className="w-5 h-5 text-surface-400" />}
                        <span className="text-sm font-medium">{file.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500">{file.type?.split('/').pop()}</td>
                    <td className="px-4 py-3 text-sm text-surface-500">{getFileSize(file.size)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar src={file.uploadedBy?.profilePicture} name={file.uploadedBy?.fullName} size="sm" />
                        <span className="text-sm">{file.uploadedBy?.fullName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500">{formatRelativeTime(file.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn-ghost p-1">
                          <Download className="w-4 h-4" />
                        </a>
                        <button className="btn-ghost p-1 text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState icon={File} title="No files" description="Upload files to get started" />
      )}
    </motion.div>
  );
};

export default Files;
