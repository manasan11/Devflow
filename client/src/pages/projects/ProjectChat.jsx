import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Send, Paperclip } from 'lucide-react';
import { messagesApi } from '../../api/messages';
import { getSocket, sendTyping } from '../../utils/socket';
import Avatar from '../../components/ui/Avatar';
import { formatRelativeTime } from '../../utils/helpers';
import { useSelector } from 'react-redux';

const ProjectChat = ({ projectId }) => {
  const { user } = useSelector((state) => state.auth);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);
  const socket = getSocket();

  const { data: messagesData } = useQuery({
    queryKey: ['project-messages', projectId],
    queryFn: () => messagesApi.getMessages(projectId),
    select: (res) => res.data.data,
    enabled: !!projectId,
  });

  useEffect(() => {
    if (messagesData?.messages) setMessages(messagesData.messages);
  }, [messagesData]);

  useEffect(() => {
    socket.emit('join-project', projectId);

    socket.on('new-message', (msg) => {
      if (msg.project === projectId || msg.project?._id === projectId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    socket.on('user-typing', ({ userId, fullName, isTyping }) => {
      setTypingUsers((prev) => ({ ...prev, [userId]: isTyping ? fullName : null }));
    });

    return () => {
      socket.emit('leave-project', projectId);
      socket.off('new-message');
      socket.off('user-typing');
    };
  }, [projectId, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    socket.emit('send-message', { content: message, projectId });
    setMessage('');
  };

  return (
    <div className="card flex flex-col h-[500px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div key={msg._id} className={`flex gap-2 ${msg.sender?._id === user?._id ? 'flex-row-reverse' : ''}`}>
            <Avatar src={msg.sender?.profilePicture} name={msg.sender?.fullName} size="sm" />
            <div className={`max-w-[75%] ${msg.sender?._id === user?._id ? 'items-end' : ''}`}>
              <div className={`p-2.5 rounded-xl text-sm ${
                msg.sender?._id === user?._id ? 'bg-primary-600 text-white' : 'bg-surface-100 dark:bg-surface-800'
              }`}>
                {msg.content}
              </div>
              <p className="text-[10px] text-surface-400 mt-0.5 px-1">{formatRelativeTime(msg.createdAt)}</p>
            </div>
          </div>
        ))}
        {Object.values(typingUsers).filter(Boolean).map((name) => (
          <p key={name} className="text-xs text-surface-400 italic">{name} is typing...</p>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t border-surface-200 dark:border-surface-700">
        <div className="flex gap-2">
          <button className="btn-ghost p-1.5"><Paperclip className="w-4 h-4" /></button>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={() => sendTyping(projectId, true)}
            onBlur={() => sendTyping(projectId, false)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="input flex-1 py-1.5"
          />
          <button onClick={handleSend} disabled={!message.trim()} className="btn-primary px-3">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectChat;
