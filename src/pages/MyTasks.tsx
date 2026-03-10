import React from 'react';
import { MainLayout } from '@/components/MainLayout';
import { useProject } from '@/contexts/ProjectContext';
import { currentUser } from '@/lib/mock-data';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Calendar, CheckCircle2, Circle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Priority } from '@/types/project';

const MyTasksPage: React.FC = () => {
  const { tasks } = useProject();

  const myTasks = tasks.filter(t => t.assigneeId === currentUser.id);

  const priorityColors: Record<Priority, string> = {
    low: 'text-green-700 dark:text-green-400',
    medium: 'text-blue-700 dark:text-blue-400',
    high: 'text-red-700 dark:text-red-400',
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">My Tasks</h1>
          <p className="text-muted-foreground">Detailed overview of all tasks assigned to you across all projects.</p>
        </div>

        <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[400px]">Task Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myTasks.length > 0 ? (
                myTasks.map((task) => (
                  <TableRow key={task.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-semibold py-4">
                      <div className="flex items-center gap-3">
                        {task.status === 'completed' ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                          <Circle className="h-5 w-5 text-muted-foreground" />
                        )}
                        <span className={cn(task.status === 'completed' && "line-through text-muted-foreground")}>
                          {task.title}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {task.status.replace('-', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={cn("text-xs font-bold uppercase tracking-wider", priorityColors[task.priority])}>
                        {task.priority}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <button className="text-sm font-medium text-primary hover:underline">View Details</button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic">
                    You don't have any tasks assigned yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </MainLayout>
  );
};

export default MyTasksPage;
