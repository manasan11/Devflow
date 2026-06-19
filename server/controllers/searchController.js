import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import catchAsync from '../utils/catchAsync.js';

export const globalSearch = catchAsync(async (req, res) => {
  const { q, type, page = 1, limit = 10 } = req.query;

  if (!q) {
    return res.json({ success: true, data: { results: [] } });
  }

  const searchRegex = new RegExp(q, 'i');
  const results = {};
  const skip = (page - 1) * limit;
  const lim = Number(limit);

  const promises = [];

  if (!type || type === 'users') {
    promises.push(
      User.find({
        $or: [
          { fullName: searchRegex },
          { username: searchRegex },
          { email: searchRegex },
        ],
      })
        .select('fullName username profilePicture email')
        .limit(lim)
        .then((users) => { results.users = users; })
    );
  }

  if (!type || type === 'projects') {
    promises.push(
      Project.find({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { tags: searchRegex },
        ],
        $or: [
          { createdBy: req.user._id },
          { 'members.user': req.user._id },
        ],
      })
        .select('name description priority status')
        .limit(lim)
        .then((projects) => { results.projects = projects; })
    );
  }

  if (!type || type === 'tasks') {
    promises.push(
      Task.find({
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { labels: searchRegex },
        ],
      })
        .populate('project', 'name')
        .select('title status priority project')
        .limit(lim)
        .then((tasks) => { results.tasks = tasks; })
    );
  }

  await Promise.all(promises);

  res.json({ success: true, data: { results } });
});
