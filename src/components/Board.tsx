import React, { useState } from 'react';
import { Column } from './Column';
import { useProject } from '@/contexts/ProjectContext';
import { Status, Task, Priority } from '@/types/project';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { users, currentUser } from '@/lib/mock-data';
import { Calendar, MessageSquare, History, Trash2, Save } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const Board: React.FC = () => {
  const { tasks, activeProject, updateTaskStatus, addTask, deleteTask, addComment } = useProject();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<Status>('todo');
  
  // New Task Form State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');
  const [newTaskAssignee, setNewTaskAssignee] = useState(users[0].id);

  // Comment State
  const [commentText, setCommentText] = useState('');

  const projectTasks = tasks.filter(t => t.projectId === activeProject?.id);

  const columns: { id: Status; title: string }[] = [
    { id: 'todo', title: 'Todo' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'completed', title: 'Completed' },
  ];

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsDetailOpen(true);
  };

  const handleAddTaskClick = (status: Status) => {
    setNewStatus(status);
    setIsCreateOpen(true);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeProject && newTaskTitle.trim()) {
      addTask({
        projectId: activeProject.id,
        title: newTaskTitle,
        description: newTaskDesc,
        status: newStatus,
        priority: newTaskPriority,
        dueDate: new Date().toISOString(),
        assigneeId: newTaskAssignee,
      });
      setIsCreateOpen(false);
      setNewTaskTitle('');
      setNewTaskDesc('');
    }
  };

  const handleAddComment = () => {
    if (selectedTask && commentText.trim()) {
      addComment(selectedTask.id, commentText);
      setCommentText('');
      // Update selectedTask locally for UI responsiveness
      setSelectedTask(prev => {
        if (!prev) return null;
        return {
          ...prev,
          comments: [
            ...prev.comments,
            {
              id: `c${Date.now()}`,
              userId: currentUser.id,
              userName: currentUser.name,
              userAvatar: currentUser.avatar,
              text: commentText,
              createdAt: new Date().toISOString(),
            }
          ]
        };
      });
    }
  };

  const handleStatusChange = (status: string) => {
    if (selectedTask) {
      updateTaskStatus(selectedTask.id, status as Status);
      setSelectedTask(prev => prev ? { ...prev, status: status as Status } : null);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex gap-6 overflow-x-auto pb-6">
        {columns.map(col => (
          <Column 
            key={col.id}
            id={col.id}
            title={col.title}
            tasks={projectTasks.filter(t => t.status === col.id)}
            onTaskClick={handleTaskClick}
            onAddTask={handleAddTaskClick}
            onDeleteTask={deleteTask}
            onDrop={(taskId, status) => updateTaskStatus(taskId, status)}
          />
        ))}
      </div>

      {/* Task Details Modal */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
          {selectedTask && (
            <>
              <DialogHeader className="p-6 pb-2">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">{selectedTask.status.replace('-', ' ')}</Badge>
                  <Badge variant="secondary" className="capitalize">{selectedTask.priority} Priority</Badge>
                </div>
                <DialogTitle className="text-2xl font-bold">{selectedTask.title}</DialogTitle>
                <DialogDescription className="text-muted-foreground mt-2">
                  Task in <span className="text-foreground font-medium">{activeProject?.name}</span>
                </DialogDescription>
              </DialogHeader>

              <Tabs defaultValue="details" className="flex-1 flex flex-col overflow-hidden">
                <div className="px-6">
                  <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0">
                    <TabsTrigger value="details" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Details</TabsTrigger>
                    <TabsTrigger value="activity" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Activity</TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 overflow-auto p-6 pt-4">
                  <TabsContent value="details" className="mt-0 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Assignee</Label>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={users.find(u => u.id === selectedTask.assigneeId)?.avatar} />
                            <AvatarFallback>{users.find(u => u.id === selectedTask.assigneeId)?.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">{users.find(u => u.id === selectedTask.assigneeId)?.name}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Due Date</Label>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{new Date(selectedTask.dueDate).toLocaleDateString('en-US', { dateStyle: 'full' })}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Status</Label>
                      <Select value={selectedTask.status} onValueChange={handleStatusChange}>
                        <SelectTrigger className="w-full max-w-[200px]">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todo">Todo</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Description</Label>
                      <div className="bg-muted/30 p-4 rounded-lg text-sm leading-relaxed border border-border/50">
                        {selectedTask.description}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        <h4 className="font-semibold text-sm">Comments ({selectedTask.comments.length})</h4>
                      </div>
                      
                      <div className="space-y-4">
                        {selectedTask.comments.map(comment => (
                          <div key={comment.id} className="flex gap-3">
                            <Avatar className="h-8 w-8 shrink-0">
                              <AvatarImage src={comment.userAvatar} />
                              <AvatarFallback>{comment.userName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 bg-muted/50 p-3 rounded-lg text-sm">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-semibold">{comment.userName}</span>
                                <span className="text-[10px] text-muted-foreground">{new Date(comment.createdAt).toLocaleString()}</span>
                              </div>
                              <p className="text-muted-foreground">{comment.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-3 mt-4">
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarImage src={currentUser.avatar} />
                          <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                          <Textarea 
                            placeholder="Add a comment..." 
                            className="min-h-[80px] bg-muted/20 border-muted-foreground/20 focus-visible:ring-primary"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                          />
                          <Button size="sm" onClick={handleAddComment} disabled={!commentText.trim()}>Post Comment</Button>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="activity" className="mt-0 space-y-4">
                    {selectedTask.activities.map(activity => (
                      <div key={activity.id} className="flex gap-4 items-start">
                        <div className="mt-1 p-1.5 bg-muted rounded-full">
                          <History className="h-3 w-3 text-muted-foreground" />
                        </div>
                        <div className="flex-1 text-sm">
                          <p>
                            <span className="font-semibold">{activity.userName}</span> {activity.action} <span className="font-medium">{activity.target}</span>
                          </p>
                          <span className="text-xs text-muted-foreground">{new Date(activity.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </TabsContent>
                </div>
              </Tabs>
              
              <DialogFooter className="p-4 bg-muted/20 border-t">
                 <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10 border-destructive/20" onClick={() => {
                   deleteTask(selectedTask.id);
                   setIsDetailOpen(false);
                 }}>
                   <Trash2 className="h-4 w-4 mr-2" />
                   Delete Task
                 </Button>
                 <Button size="sm" onClick={() => setIsDetailOpen(false)}>
                   <Save className="h-4 w-4 mr-2" />
                   Save Changes
                 </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Task Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Task to {newStatus.replace('-', ' ')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateTask} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">Task Title</Label>
              <Input 
                id="task-title" 
                value={newTaskTitle} 
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="What needs to be done?"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-desc">Description</Label>
              <Textarea 
                id="task-desc" 
                value={newTaskDesc} 
                onChange={(e) => setNewTaskDesc(e.target.value)}
                placeholder="Details about the task"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={newTaskPriority} onValueChange={(v) => setNewTaskPriority(v as Priority)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assign To</Label>
                <Select value={newTaskAssignee} onValueChange={setNewTaskAssignee}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map(user => (
                      <SelectItem key={user.id} value={user.id}>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-4 w-4">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          {user.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" className="w-full">Create Task</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
