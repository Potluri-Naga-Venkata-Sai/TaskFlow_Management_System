import { ListTodo } from 'lucide-react';
import TaskCollectionView from '../components/tasks/TaskCollectionView';

export default function AllTasks() {
  return (
    <TaskCollectionView
      title="All Tasks"
      subtitle="Search, filter, sort, and manage every task stored in MongoDB."
      syncUrl
      emptyIcon={ListTodo}
      emptyTitle="No tasks yet"
      emptyDescription="Create your first task to start tracking progress inside TaskFlow."
    />
  );
}
