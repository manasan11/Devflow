import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';
import { authApi } from '../../api/auth';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const verify = async () => {
      try {
        await authApi.verifyEmail(token);
        setStatus('success');
      } catch {
        setStatus('error');
      }
    };
    verify();
  }, [token]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
      {status === 'loading' && (
        <div className="w-12 h-12 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      )}
      {status === 'success' && (
        <>
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Email verified!</h1>
          <p className="text-surface-500 mb-6">Your email has been verified successfully.</p>
          <Link to="/login" className="btn-primary">Continue to Login</Link>
        </>
      )}
      {status === 'error' && (
        <>
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Verification failed</h1>
          <p className="text-surface-500 mb-6">The verification link is invalid or expired.</p>
          <Link to="/login" className="btn-primary">Back to Login</Link>
        </>
      )}
    </motion.div>
  );
};

export default VerifyEmail;
