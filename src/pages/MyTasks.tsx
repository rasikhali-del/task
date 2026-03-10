import React, { useEffect, useState } from 'react';
import { MainLayout } from '@/components/MainLayout';
import { useAuth } from '@/contexts/AuthContext';
import { taskService } from '@/services/taskService';
import { type Task } from '@/contexts/ProjectContext';
import { demoTasks, demoProjects } from '@/lib/demo-data';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type Priority = 'low' | 'medium' | 'high';

const MyTasksPage: React.FC = () => {
  const { user, demoMode } = useAuth();
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyTasks = async () => {
      if (demoMode) {
        // In demo mode, filter demo tasks assigned to current user and enrich with project name
        const userTasks = demoTasks
          .filter(t => t.assignee?._id === user?._id)
          .map(t => {
            const proj = demoProjects.find(p => p._id === (typeof t.project === 'object' ? t.project._id : t.project));
            return { ...t, project: proj ? { _id: proj._id, name: proj.name } : t.project };
          });
        setMyTasks(userTasks);
        setLoading(false);
        return;
      }
      try {
        const data = await taskService.getMyTasks();
        setMyTasks(data.tasks);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchMyTasks();
  }, [user, demoMode]);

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

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[400px]">Task Name</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Due Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myTasks.length > 0 ? (
                  myTasks.map((task) => (
                    <TableRow key={task._id} className="hover:bg-muted/30 transition-colors">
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
                        <span className="text-sm text-muted-foreground">
                          {typeof task.project === 'object' && task.project?.name ? task.project.name : '—'}
                        </span>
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
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                        </div>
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
        )}
      </div>
    </MainLayout>
  );
};

export default MyTasksPage;
