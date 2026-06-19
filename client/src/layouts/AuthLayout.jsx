import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

const AuthLayout = () => (
  <div className="min-h-screen flex">
    <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-white/10" />
      <div className="relative flex flex-col justify-center px-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold text-white mb-4">DevFlow</h1>
          <p className="text-primary-100 text-lg max-w-md">
            The all-in-one developer collaboration platform. Manage projects,
            communicate in real-time, and ship products faster.
          </p>
          <div className="mt-12 space-y-4">
            {['Project Management', 'Real-time Chat', 'Kanban Boards', 'Team Analytics'].map((feature, i) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3 text-primary-100"
              >
                <div className="w-2 h-2 rounded-full bg-primary-300" />
                {feature}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  </div>
);

export default AuthLayout;
