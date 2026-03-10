import React from 'react';
import { Plus, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type Task } from '@/contexts/ProjectContext';
import { TaskCard } from './TaskCard';
import { cn } from '@/lib/utils';

type Status = 'todo' | 'in-progress' | 'completed';

interface ColumnProps {
  id: Status;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (status: Status) => void;
  onDeleteTask: (id: string) => void;
  onDrop: (taskId: string, status: Status) => void;
}

export const Column: React.FC<ColumnProps> = ({ id, title, tasks, onTaskClick, onAddTask, onDeleteTask, onDrop }) => {
  const [isOver, setIsOver] = React.useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsOver(true);
  };

  const handleDragLeave = () => {
    setIsOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onDrop(taskId, id);
    }
    setIsOver(false);
  };

  return (
    <div 
      className={cn(
        "flex flex-col gap-4 p-4 bg-muted/50 rounded-xl min-w-[320px] max-w-[400px] h-full flex-1 transition-colors",
        isOver && "bg-muted shadow-inner ring-2 ring-primary/20"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between px-2 mb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm tracking-wide uppercase text-muted-foreground">{title}</h3>
          <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded-full text-[10px] font-bold">
            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onAddTask(id)}>
            <Plus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {}}>
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/40">
        {tasks.map((task) => (
          <TaskCard 
            key={task._id} 
            task={task} 
            onClick={onTaskClick}
            onDelete={onDeleteTask}
          />
        ))}
        {tasks.length === 0 && (
          <div className="h-24 border-2 border-dashed rounded-lg flex items-center justify-center text-muted-foreground text-xs italic">
            No tasks in this column
          </div>
        )}
      </div>
    </div>
  );
};
