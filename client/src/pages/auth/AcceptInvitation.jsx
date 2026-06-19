import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { authApi } from '../../api/auth';
import API from '../../api/axios';

const AcceptInvitation = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [projectName, setProjectName] = useState('');

  useEffect(() => {
    const accept = async () => {
      try {
        const { data } = await API.post(`/api/invitations/${token}/accept`);
        setProjectName(data.data?.projectName || 'the project');
        setStatus('success');
      } catch {
        setStatus('error');
      }
    };
    accept();
  }, [token]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
      {status === 'loading' && (
        <div>
          <Loader2 className="w-12 h-12 animate-spin text-primary-600 mx-auto mb-4" />
          <h1 className="text-xl font-bold">Accepting invitation...</h1>
        </div>
      )}
      {status === 'success' && (
        <>
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Welcome aboard!</h1>
          <p className="text-surface-500 mb-6">You've joined <strong>{projectName}</strong>.</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">Go to Dashboard</button>
        </>
      )}
      {status === 'error' && (
        <>
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Invalid or expired invitation</h1>
          <p className="text-surface-500 mb-6">This invitation link is no longer valid.</p>
          <Link to="/dashboard" className="btn-primary">Go to Dashboard</Link>
        </>
      )}
    </motion.div>
  );
};

export default AcceptInvitation;
