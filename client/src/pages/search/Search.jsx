import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search as SearchIcon, FolderKanban, CheckSquare, Users } from 'lucide-react';
import { searchApi } from '../../api/search';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { TASK_PRIORITY } from '../../utils/constants';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [query, setQuery] = useState(q);

  const { data, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: () => searchApi.globalSearch({ q }),
    select: (res) => res.data.data,
    enabled: !!q,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        setSearchParams({ q: query });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, setSearchParams]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-6">
      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, tasks, users..."
          className="input pl-12 py-3 text-lg"
          autoFocus
        />
      </div>

      {isLoading && <CardSkeleton />}

      {data?.results && (
        <div className="space-y-6">
          {data.results.projects?.length > 0 && (
            <div className="card p-4">
              <h2 className="font-semibold mb-3">Projects</h2>
              <div className="space-y-2">
                {data.results.projects.map((p) => (
                  <Link key={p._id} to={`/projects/${p._id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800">
                    <FolderKanban className="w-5 h-5 text-primary-500" />
                    <div>
                      <p className="text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-surface-500">{p.status}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {data.results.tasks?.length > 0 && (
            <div className="card p-4">
              <h2 className="font-semibold mb-3">Tasks</h2>
              <div className="space-y-2">
                {data.results.tasks.map((t) => {
                  const priority = TASK_PRIORITY[t.priority] || TASK_PRIORITY.medium;
                  return (
                    <Link key={t._id} to={`/tasks/${t._id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800">
                      <CheckSquare className="w-5 h-5 text-primary-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{t.title}</p>
                        <p className="text-xs text-surface-500">{t.project?.name}</p>
                      </div>
                      <span className={`badge ${priority.color}`}>{t.priority}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {data.results.users?.length > 0 && (
            <div className="card p-4">
              <h2 className="font-semibold mb-3">Users</h2>
              <div className="space-y-2">
                {data.results.users.map((u) => (
                  <div key={u._id} className="flex items-center gap-3 p-3 rounded-lg">
                    <Avatar src={u.profilePicture} name={u.fullName} size="sm" />
                    <div>
                      <p className="text-sm font-medium">{u.fullName}</p>
                      <p className="text-xs text-surface-500">@{u.username}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!data.results.projects?.length && !data.results.tasks?.length && !data.results.users?.length && q && (
            <div className="text-center py-12 text-surface-400">
              <SearchIcon className="w-12 h-12 mx-auto mb-3" />
              <p>No results found for "{q}"</p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default Search;
