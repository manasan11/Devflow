import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft } from 'lucide-react';
import { forgotPasswordSchema } from '../../utils/validators';
import { useAuth } from '../../hooks/useAuth';

const ForgotPassword = () => {
  const [sent, setSent] = useState(false);
  const { forgotPassword } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data) => {
    await forgotPassword(data.email);
    setSent(true);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-xl bg-primary-600 flex items-center justify-center mx-auto mb-4">
          <Mail className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold">Forgot password?</h1>
        <p className="text-surface-500 mt-1">
          {sent ? 'Check your email for reset link' : "Enter your email and we'll send you a reset link"}
        </p>
      </div>

      {!sent ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              {...register('email')}
              className={`input ${errors.email ? 'input-error' : ''}`}
              placeholder="you@company.com"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>
          <button type="submit" className="btn-primary w-full">
            Send Reset Link
          </button>
        </form>
      ) : (
        <div className="text-center">
          <p className="text-sm text-surface-500 mb-4">
            If an account with that email exists, we've sent a password reset link.
          </p>
        </div>
      )}

      <Link
        to="/login"
        className="flex items-center justify-center gap-2 text-sm text-surface-500 hover:text-surface-700 mt-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to login
      </Link>
    </motion.div>
  );
};

export default ForgotPassword;
