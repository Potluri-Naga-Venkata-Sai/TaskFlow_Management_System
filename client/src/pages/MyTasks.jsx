import { UserCheck } from 'lucide-react';
import TaskCollectionView from '../components/tasks/TaskCollectionView';
import { useTaskFlow } from '../context/TaskFlowContext';

export default function MyTasks() {
  const { preferences } = useTaskFlow();

  return (
    <TaskCollectionView
      title="My Tasks"
      subtitle={`Dedicated workspace view for ${preferences.displayName}'s tasks with filtering and sorting.`}
      emptyIcon={UserCheck}
      emptyTitle="Your task list is empty"
      emptyDescription="Add a task to organize your personal queue and track deadlines."
    />
  );
}
