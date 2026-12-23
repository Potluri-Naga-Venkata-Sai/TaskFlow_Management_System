import { Clock3 } from 'lucide-react';
import TaskCollectionView from '../components/tasks/TaskCollectionView';

export default function InProgress() {
  return (
    <TaskCollectionView
      title="In Progress"
      subtitle="Focus on tasks that are actively being worked on right now."
      fixedStatus="In Progress"
      emptyIcon={Clock3}
      emptyTitle="No tasks in progress"
      emptyDescription="Move an existing task to In Progress or create a new active task."
    />
  );
}
