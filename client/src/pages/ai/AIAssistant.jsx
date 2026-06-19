import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Bot, Send, FileText, Code, MessageSquare, BookOpen, Bug, Sparkles, CheckSquare, RefreshCw } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import { aiApi } from '../../api/ai';

const features = [
  { id: 'readme', icon: FileText, label: 'Generate README', prompt: 'Generate a professional README.md for my project', color: 'bg-blue-500' },
  { id: 'doc', icon: BookOpen, label: 'Documentation', prompt: 'Generate API documentation for my project', color: 'bg-amber-500' },
  { id: 'commit', icon: MessageSquare, label: 'Commit Message', prompt: 'Generate a git commit message for: ', color: 'bg-green-500' },
  { id: 'explain', icon: Code, label: 'Explain Code', prompt: 'Explain this code: ', color: 'bg-violet-500' },
  { id: 'bug', icon: Bug, label: 'Bug Analysis', prompt: 'Analyze this bug: ', color: 'bg-red-500' },
  { id: 'task', icon: CheckSquare, label: 'Task Description', prompt: 'Generate a task description for: ', color: 'bg-primary-500' },
];

const AIAssistant = () => {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([]);
  const [activeFeature, setActiveFeature] = useState(null);

  const chatMutation = useMutation({
    mutationFn: (data) => aiApi.chat(data),
    onSuccess: (res) => {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.data.data.response },
      ]);
    },
    onError: (err) => {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.response?.data?.message || 'Failed to get response'}` },
      ]);
    },
  });

  const handleSend = async () => {
    if (!prompt.trim()) return;

    const userMessage = { role: 'user', content: prompt };
    setMessages((prev) => [...prev, userMessage]);
    chatMutation.mutate({ prompt, feature: activeFeature });
    setPrompt('');
    setActiveFeature(null);
  };

  const handleFeatureClick = (feature) => {
    setActiveFeature(feature.id);
    setPrompt(feature.prompt);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Bot className="w-6 h-6 text-primary-500" />
          AI Assistant
        </h1>
        <p className="text-surface-500 mt-1">Leverage AI to boost your development productivity</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {features.map((feature) => (
          <motion.button
            key={feature.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleFeatureClick(feature)}
            className="card-hover p-3 flex flex-col items-center gap-2 text-sm"
          >
            <div className={`w-9 h-9 rounded-lg ${feature.color} flex items-center justify-center`}>
              <feature.icon className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs font-medium text-center">{feature.label}</span>
          </motion.button>
        ))}
      </div>

      <div className="card flex flex-col h-[450px]">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-surface-200 dark:border-surface-700">
          <Sparkles className="w-4 h-4 text-primary-500" />
          <span className="text-sm font-medium">AI Chat</span>
          <Badge variant="primary" className="text-[10px]">Beta</Badge>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-surface-400">
              <Bot className="w-12 h-12 mb-3" />
              <p className="text-sm font-medium">How can I help you today?</p>
              <p className="text-xs mt-1">Choose a feature above or type your question</p>
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-violet-100 dark:bg-violet-900/30'
              }`}>
                {msg.role === 'user' ? (
                  <span className="text-sm font-medium text-primary-600">U</span>
                ) : (
                  <Bot className="w-4 h-4 text-violet-600" />
                )}
              </div>
              <div className={`max-w-[80%] p-3 rounded-xl text-sm whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-surface-100 dark:bg-surface-800 text-surface-900 dark:text-surface-50'
              }`}>
                {msg.content}
              </div>
            </motion.div>
          ))}

          {chatMutation.isPending && (
            <div className="flex items-center gap-2 text-sm text-surface-400 ml-11">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Thinking...
            </div>
          )}
        </div>

        <div className="p-4 border-t border-surface-200 dark:border-surface-700">
          <div className="flex gap-3">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !chatMutation.isPending && handleSend()}
              placeholder="Ask the AI assistant anything..."
              className="input flex-1"
              disabled={chatMutation.isPending}
            />
            <button onClick={handleSend} disabled={!prompt.trim() || chatMutation.isPending} className="btn-primary">
              {chatMutation.isPending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AIAssistant;
