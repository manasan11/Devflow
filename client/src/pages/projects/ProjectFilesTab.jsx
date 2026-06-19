import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Upload, Search, File, Image, FileText, Archive, Trash2, Download } from 'lucide-react';
import { filesApi } from '../../api/files';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import Avatar from '../../components/ui/Avatar';
import { formatRelativeTime, getFileSize } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ProjectFilesTab = ({ projectId }) => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const fileInputRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ['files', projectId, search],
    queryFn: () => filesApi.getFiles(projectId, { search }),
    select: (res) => res.data.data,
    enabled: !!projectId,
  });

  const uploadMutation = useMutation({
    mutationFn: (formData) => filesApi.upload(projectId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files', projectId] });
      toast.success('File uploaded');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Upload failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => filesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files', projectId] });
      toast.success('File deleted');
    },
  });

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    uploadMutation.mutate(formData);
    e.target.value = '';
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Files</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="input pl-9 py-1.5 text-sm w-48"
            />
          </div>
          <button onClick={() => fileInputRef.current?.click()} className="btn-primary text-sm" disabled={uploadMutation.isPending}>
            <Upload className="w-4 h-4" />
            {uploadMutation.isPending ? 'Uploading...' : 'Upload'}
          </button>
          <input ref={fileInputRef} type="file" onChange={handleUpload} className="hidden" />
        </div>
      </div>

      {isLoading ? <CardSkeleton /> : (data?.files || []).length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200 dark:border-surface-700">
                <th className="text-left px-3 py-2.5 text-xs font-medium text-surface-500 uppercase">Name</th>
                <th className="text-left px-3 py-2.5 text-xs font-medium text-surface-500 uppercase">Type</th>
                <th className="text-left px-3 py-2.5 text-xs font-medium text-surface-500 uppercase">Size</th>
                <th className="text-left px-3 py-2.5 text-xs font-medium text-surface-500 uppercase">Uploaded</th>
                <th className="text-right px-3 py-2.5 text-xs font-medium text-surface-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.files.map((file) => (
                <tr key={file._id} className="border-b border-surface-100 dark:border-surface-800 hover:bg-surface-50 dark:hover:bg-surface-800">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      {file.type?.startsWith('image/') ? <Image className="w-4 h-4 text-primary-500" /> :
                       file.type?.includes('pdf') ? <FileText className="w-4 h-4 text-red-500" /> :
                       file.type?.includes('zip') ? <Archive className="w-4 h-4 text-amber-500" /> :
                       <File className="w-4 h-4 text-surface-400" />}
                      <span className="text-sm">{file.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-sm text-surface-500">{file.type?.split('/').pop()}</td>
                  <td className="px-3 py-2.5 text-sm text-surface-500">{getFileSize(file.size)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Avatar src={file.uploadedBy?.profilePicture} name={file.uploadedBy?.fullName} size="sm" />
                      <span className="text-xs text-surface-500">{formatRelativeTime(file.createdAt)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn-ghost p-1">
                        <Download className="w-3.5 h-3.5" />
                      </a>
                      <button onClick={() => deleteMutation.mutate(file._id)} className="btn-ghost p-1 text-red-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={File} title="No files" description="Upload files to share with your team" />
      )}
    </div>
  );
};

export default ProjectFilesTab;
