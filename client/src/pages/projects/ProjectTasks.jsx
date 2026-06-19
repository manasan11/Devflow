import KanbanBoard from '../../components/KanbanBoard';

const ProjectTasks = ({ projectId }) => (
  <div className="card p-5">
    <KanbanBoard projectId={projectId} />
  </div>
);

export default ProjectTasks;
