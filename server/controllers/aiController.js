import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

export const aiChat = catchAsync(async (req, res) => {
  const { prompt, feature } = req.body;

  if (!prompt) throw new AppError('Prompt is required', 400);

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    const demoResponses = {
      readme: `# Project README\n\n## Overview\nA brief description of your project based on: "${prompt}"\n\n## Features\n- Feature 1\n- Feature 2\n- Feature 3\n\n## Installation\n\`\`\`bash\nnpm install\n\`\`\`\n\n## Usage\n\`\`\`bash\nnpm start\n\`\`\`\n\n## License\nMIT`,
      commit: `feat: ${prompt.toLowerCase().slice(0, 50)}`,
      bug: `## Bug Analysis\n\n**Issue:** ${prompt}\n\n**Likely Cause:** Check for null/undefined values, incorrect state management, or missing error handling.\n\n**Suggested Fix:**\n1. Add input validation\n2. Implement proper error boundaries\n3. Add logging for debugging\n\n**Prevention:** Add unit tests and type checking.`,
      default: `I understand you're asking about: "${prompt}". To get the best AI-powered responses, add your OpenAI API key to the server environment variables (\`OPENAI_API_KEY\`). Once configured, I can generate READMEs, documentation, commit messages, bug analyses, and more.`,
    };

    let response;
    if (feature === 'readme') response = demoResponses.readme;
    else if (feature === 'commit') response = demoResponses.commit;
    else if (feature === 'bug') response = demoResponses.bug;
    else response = demoResponses.default;

    return res.json({ success: true, data: { response } });
  }

  try {
    const { default: OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey });

    const systemPrompt = feature === 'readme' ? 'You are a technical writer. Generate a professional README.md in markdown.' :
      feature === 'commit' ? 'You generate concise git commit messages.' :
      feature === 'bug' ? 'You are a senior debugger. Analyze bugs thoroughly.' :
      feature === 'doc' ? 'You generate API documentation in markdown.' :
      feature === 'explain' ? 'You explain code clearly and concisely.' :
      feature === 'task' ? 'You write detailed task descriptions for developers.' :
      'You are a helpful AI assistant for developers.';

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      max_tokens: 1000,
    });

    const response = completion.choices[0]?.message?.content || 'No response generated.';
    res.json({ success: true, data: { response } });
  } catch (error) {
    console.error('AI error:', error.message);
    res.json({
      success: true,
      data: { response: `AI service error: ${error.message}. Please check your API key and try again.` },
    });
  }
});
