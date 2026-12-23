import { CheckCircle2 } from 'lucide-react';
import TaskCollectionView from '../components/tasks/TaskCollectionView';

export default function Completed() {
  return (
    <TaskCollectionView
      title="Completed"
      subtitle="Review finished tasks and monitor your completed work."
      fixedStatus="Completed"
      emptyIcon={CheckCircle2}
      emptyTitle="No completed tasks yet"
      emptyDescription="Mark a task as Completed once you finish it and it will appear here."
    />
  );
}
