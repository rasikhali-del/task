import React, { useState, useEffect } from 'react';
import { Column } from './Column';
import { useProject, type Task } from '@/contexts/ProjectContext';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, MessageSquare, History, Trash2, Save, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { commentService } from '@/services/commentService';
import { activityService } from '@/services/activityService';
import { useSocket } from '@/contexts/SocketContext';

type Status = 'todo' | 'in-progress' | 'completed';
type Priority = 'low' | 'medium' | 'high';

interface CommentItem {
  _id: string;
  text: string;
  user: { _id: string; name: string; email: string; avatar: string };
  createdAt: string;
}

interface ActivityItem {
  _id: string;
  user: { _id: string; name: string; avatar: string };
  action: string;
  target: string;
  createdAt: string;
}

export const Board: React.FC = () => {
  const { tasks, activeProject, updateTaskStatus, addTask, deleteTask, tasksLoading } = useProject();
  const { user, demoMode } = useAuth();
  const { socket } = useSocket();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<Status>('todo');

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);

  const columns: { id: Status; title: string }[] = [
    { id: 'todo', title: 'Todo' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'completed', title: 'Completed' },
  ];

  useEffect(() => {
    if (selectedTask && isDetailOpen) {
      if (demoMode) {
        // In demo mode, show empty comments/activities
        setComments([]);
        setActivities([]);
        setLoadingComments(false);
        return;
      }
      setLoadingComments(true);
      Promise.all([
        commentService.getCommentsByTask(selectedTask._id),
        activityService.getActivitiesByTask(selectedTask._id),
      ]).then(([commentsData, activitiesData]) => {
        setComments(commentsData.comments);
        setActivities(activitiesData.activities);
      }).finally(() => setLoadingComments(false));

      if (socket) socket.emit('join:task', selectedTask._id);
    }
    return () => {
      if (socket && selectedTask) socket.emit('leave:task', selectedTask._id);
    };
  }, [selectedTask?._id, isDetailOpen, socket, demoMode]);

  useEffect(() => {
    if (!socket) return;
    const handleCommentAdded = ({ comment }: { comment: CommentItem }) => {
      setComments(prev => prev.some(c => c._id === comment._id) ? prev : [...prev, comment]);
    };
    socket.on('comment:added', handleCommentAdded);
    return () => { socket.off('comment:added', handleCommentAdded); };
  }, [socket]);

  const handleTaskClick = (task: Task) => { setSelectedTask(task); setIsDetailOpen(true); };

  const handleAddTaskClick = (status: Status) => {
    setNewStatus(status);
    setNewTaskAssignee(user?._id || '');
    setIsCreateOpen(true);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeProject && newTaskTitle.trim()) {
      try {
        await addTask({ title: newTaskTitle, description: newTaskDesc, status: newStatus, priority: newTaskPriority, dueDate: newTaskDueDate || undefined, assignee: newTaskAssignee || undefined });
        setIsCreateOpen(false); setNewTaskTitle(''); setNewTaskDesc(''); setNewTaskDueDate('');
      } catch { /* handled in context */ }
    }
  };

  const handleAddComment = async () => {
    if (selectedTask && commentText.trim()) {
      if (demoMode) {
        const newComment: CommentItem = {
          _id: 'dc_' + Date.now(),
          text: commentText,
          user: { _id: user?._id || '', name: user?.name || '', email: user?.email || '', avatar: user?.avatar || '' },
          createdAt: new Date().toISOString(),
        };
        setComments(prev => [...prev, newComment]);
        setCommentText('');
        return;
      }
      try {
        const data = await commentService.addComment({ text: commentText, taskId: selectedTask._id });
        setComments(prev => prev.some(c => c._id === data.comment._id) ? prev : [...prev, data.comment]);
        setCommentText('');
      } catch { /* handled */ }
    }
  };

  const handleStatusChange = async (status: string) => {
    if (selectedTask) {
      await updateTaskStatus(selectedTask._id, status);
      setSelectedTask(prev => prev ? { ...prev, status: status as Status } : null);
    }
  };

  const handleDeleteTask = async () => {
    if (selectedTask) { await deleteTask(selectedTask._id); setIsDetailOpen(false); setSelectedTask(null); }
  };

  if (tasksLoading) {
    return <div className="h-full flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex gap-6 overflow-x-auto pb-6">
        {columns.map(col => (
          <Column key={col.id} id={col.id} title={col.title} tasks={tasks.filter(t => t.status === col.id)} onTaskClick={handleTaskClick} onAddTask={handleAddTaskClick} onDeleteTask={(id) => deleteTask(id)} onDrop={(taskId, status) => updateTaskStatus(taskId, status)} />
        ))}
      </div>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
          {selectedTask && (
            <>
              <DialogHeader className="p-6 pb-2">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="capitalize">{selectedTask.status.replace('-', ' ')}</Badge>
                  <Badge variant="secondary" className="capitalize">{selectedTask.priority} Priority</Badge>
                </div>
                <DialogTitle className="text-2xl font-bold">{selectedTask.title}</DialogTitle>
                <DialogDescription>Task in <span className="text-foreground font-medium">{activeProject?.name}</span></DialogDescription>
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
                          {selectedTask.assignee ? (<><Avatar className="h-8 w-8"><AvatarImage src={selectedTask.assignee.avatar} /><AvatarFallback>{selectedTask.assignee.name.charAt(0)}</AvatarFallback></Avatar><span className="text-sm font-medium">{selectedTask.assignee.name}</span></>) : (<span className="text-sm text-muted-foreground">Unassigned</span>)}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Due Date</Label>
                        <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-muted-foreground" /><span>{selectedTask.dueDate ? new Date(selectedTask.dueDate).toLocaleDateString('en-US', { dateStyle: 'full' }) : 'No due date'}</span></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Status</Label>
                      <Select value={selectedTask.status} onValueChange={handleStatusChange}>
                        <SelectTrigger className="w-full max-w-[200px]"><SelectValue placeholder="Status" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="todo">Todo</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Description</Label>
                      <div className="bg-muted/30 p-4 rounded-lg text-sm leading-relaxed border border-border/50">{selectedTask.description || 'No description provided.'}</div>
                    </div>
                    <Separator />
                    <div className="space-y-4">
                      <div className="flex items-center gap-2"><MessageSquare className="h-4 w-4 text-muted-foreground" /><h4 className="font-semibold text-sm">Comments ({comments.length})</h4></div>
                      {loadingComments ? (<div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>) : (
                        <div className="space-y-4">
                          {comments.map(comment => (
                            <div key={comment._id} className="flex gap-3">
                              <Avatar className="h-8 w-8 shrink-0"><AvatarImage src={comment.user.avatar} /><AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback></Avatar>
                              <div className="flex-1 bg-muted/50 p-3 rounded-lg text-sm">
                                <div className="flex items-center justify-between mb-1"><span className="font-semibold">{comment.user.name}</span><span className="text-[10px] text-muted-foreground">{new Date(comment.createdAt).toLocaleString()}</span></div>
                                <p className="text-muted-foreground">{comment.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-3 mt-4">
                        <Avatar className="h-8 w-8 shrink-0"><AvatarImage src={user?.avatar || ''} /><AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback></Avatar>
                        <div className="flex-1 space-y-2">
                          <Textarea placeholder="Add a comment..." className="min-h-[80px]" value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                          <Button size="sm" onClick={handleAddComment} disabled={!commentText.trim()}>Post Comment</Button>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="activity" className="mt-0 space-y-4">
                    {activities.length > 0 ? activities.map(a => (
                      <div key={a._id} className="flex gap-4 items-start">
                        <div className="mt-1 p-1.5 bg-muted rounded-full"><History className="h-3 w-3 text-muted-foreground" /></div>
                        <div className="flex-1 text-sm"><p><span className="font-semibold">{a.user.name}</span> {a.action} <span className="font-medium">{a.target}</span></p><span className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleString()}</span></div>
                      </div>
                    )) : (<p className="text-sm text-muted-foreground text-center py-8">No activity yet</p>)}
                  </TabsContent>
                </div>
              </Tabs>
              <DialogFooter className="p-4 bg-muted/20 border-t">
                <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10 border-destructive/20" onClick={handleDeleteTask}><Trash2 className="h-4 w-4 mr-2" />Delete Task</Button>
                <Button size="sm" onClick={() => setIsDetailOpen(false)}><Save className="h-4 w-4 mr-2" />Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Task to <span className="capitalize">{newStatus.replace('-', ' ')}</span></DialogTitle></DialogHeader>
          <form onSubmit={handleCreateTask} className="space-y-4 mt-4">
            <div className="space-y-2"><Label htmlFor="task-title">Task Title</Label><Input id="task-title" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="What needs to be done?" required /></div>
            <div className="space-y-2"><Label htmlFor="task-desc">Description</Label><Textarea id="task-desc" value={newTaskDesc} onChange={(e) => setNewTaskDesc(e.target.value)} placeholder="Details about the task" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={newTaskPriority} onValueChange={(v) => setNewTaskPriority(v as Priority)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-2">
                <Label>Assign To</Label>
                <Select value={newTaskAssignee} onValueChange={setNewTaskAssignee}><SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger><SelectContent>{activeProject?.members.map(m => (<SelectItem key={m._id} value={m._id}><div className="flex items-center gap-2"><Avatar className="h-4 w-4"><AvatarImage src={m.avatar} /><AvatarFallback>{m.name.charAt(0)}</AvatarFallback></Avatar>{m.name}</div></SelectItem>))}</SelectContent></Select>
              </div>
            </div>
            <div className="space-y-2"><Label htmlFor="task-due">Due Date</Label><Input id="task-due" type="date" value={newTaskDueDate} onChange={(e) => setNewTaskDueDate(e.target.value)} /></div>
            <Button type="submit" className="w-full">Create Task</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
