import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Send, Search, Paperclip } from 'lucide-react';
import { projectsApi } from '../../api/projects';
import { messagesApi } from '../../api/messages';
import { getSocket, joinProjectRoom, leaveProjectRoom, sendTyping } from '../../utils/socket';
import Avatar from '../../components/ui/Avatar';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatRelativeTime } from '../../utils/helpers';
import { useSelector } from 'react-redux';

const Chat = () => {
  const { user } = useSelector((state) => state.auth);
  const [selectedProject, setSelectedProject] = useState(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);
  const socket = getSocket();

  const { data: projectsData } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getAll({ limit: 100 }),
    select: (res) => res.data.data,
  });

  const { data: messagesData } = useQuery({
    queryKey: ['messages', selectedProject],
    queryFn: () => messagesApi.getMessages(selectedProject),
    select: (res) => res.data.data,
    enabled: !!selectedProject,
  });

  useEffect(() => {
    if (messagesData?.messages) {
      setMessages(messagesData.messages);
    }
  }, [messagesData]);

  useEffect(() => {
    if (selectedProject) {
      joinProjectRoom(selectedProject);
      return () => {
        leaveProjectRoom(selectedProject);
      };
    }
  }, [selectedProject]);

  useEffect(() => {
    socket.on('new-message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('user-typing', ({ userId, fullName, isTyping }) => {
      setTypingUsers((prev) => ({
        ...prev,
        [userId]: isTyping ? fullName : null,
      }));
    });

    return () => {
      socket.off('new-message');
      socket.off('user-typing');
    };
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim() || !selectedProject) return;
    socket.emit('send-message', {
      content: message,
      projectId: selectedProject,
    });
    setMessage('');
  };

  const handleTyping = (isTyping) => {
    if (selectedProject) {
      sendTyping(selectedProject, isTyping);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-[calc(100vh-8rem)] gap-4">
      <div className="w-72 card p-4 flex-shrink-0 overflow-y-auto">
        <h2 className="font-semibold mb-4">Projects</h2>
        <div className="space-y-1">
          {projectsData?.projects?.map((project) => (
            <button
              key={project._id}
              onClick={() => setSelectedProject(project._id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                selectedProject === project._id
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700'
                  : 'hover:bg-surface-50 dark:hover:bg-surface-800'
              }`}
            >
              {project.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 card flex flex-col">
        {selectedProject ? (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`flex gap-3 ${msg.sender?._id === user?._id ? 'flex-row-reverse' : ''}`}
                >
                  <Avatar src={msg.sender?.profilePicture} name={msg.sender?.fullName} size="sm" />
                  <div className={`max-w-[70%] ${msg.sender?._id === user?._id ? 'items-end' : ''}`}>
                    <div className={`p-3 rounded-xl text-sm ${
                      msg.sender?._id === user?._id
                        ? 'bg-primary-600 text-white'
                        : 'bg-surface-100 dark:bg-surface-800'
                    }`}>
                      {msg.content}
                    </div>
                    <p className="text-[10px] text-surface-400 mt-1">{formatRelativeTime(msg.createdAt)}</p>
                  </div>
                </div>
              ))}
              {Object.values(typingUsers).filter(Boolean).map((name) => (
                <p key={name} className="text-xs text-surface-400 italic">{name} is typing...</p>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-surface-200 dark:border-surface-700">
              <div className="flex gap-3">
                <button className="btn-ghost p-2">
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onFocus={() => handleTyping(true)}
                  onBlur={() => handleTyping(false)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type a message..."
                  className="input flex-1"
                />
                <button onClick={handleSend} disabled={!message.trim()} className="btn-primary">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-surface-400">Select a project to start chatting</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Chat;
