import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { projectService } from '@/services/projectService';
import { taskService } from '@/services/taskService';
import { useAuth } from '@/contexts/AuthContext';
import { useSocket } from '@/contexts/SocketContext';
import { toast } from 'sonner';
import { demoProjects, demoTasks, demoUsers } from '@/lib/demo-data';

export interface ProjectMember {
  _id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  owner: ProjectMember;
  members: ProjectMember[];
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  project: string | { _id: string; name: string };
  assignee: ProjectMember | null;
  createdBy: ProjectMember;
  attachments: { filename: string; url: string; uploadedAt: string }[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface ProjectContextType {
  projects: Project[];
  tasks: Task[];
  activeProject: Project | null;
  loading: boolean;
  tasksLoading: boolean;
  setActiveProjectId: (id: string) => void;
  addTask: (data: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    dueDate?: string;
    assignee?: string;
  }) => Promise<void>;
  updateTaskStatus: (taskId: string, newStatus: string) => Promise<void>;
  updateTask: (taskId: string, data: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  addProject: (data: { name: string; description: string }) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  inviteToProject: (projectId: string, userId: string) => Promise<void>;
  refreshProjects: () => Promise<void>;
  refreshTasks: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider = ({ children }: { children: ReactNode }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeProjectId, setActiveProjectIdState] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(false);
  const { user, isAuthenticated, demoMode } = useAuth();
  const { socket } = useSocket();

  const activeProject = projects.find(p => p._id === activeProjectId) || null;

  // ─── Demo-mode helpers ────────────────────────────────────────────
  const loadDemoProjects = useCallback(() => {
    // Show projects where the logged-in demo user is a member
    const userProjects = demoProjects.filter(p =>
      p.members.some(m => m._id === user?._id)
    );
    // If user registered fresh (not one of the preset demo users), show all projects
    const result = userProjects.length > 0 ? userProjects : demoProjects;
    setProjects(result);
    if (result.length > 0 && !activeProjectId) {
      setActiveProjectIdState(result[0]._id);
    }
  }, [user, activeProjectId]);

  const loadDemoTasks = useCallback(() => {
    if (!activeProjectId) { setTasks([]); return; }
    const projectTasks = demoTasks.filter(t => {
      const pid = typeof t.project === 'object' ? t.project._id : t.project;
      return pid === activeProjectId;
    });
    setTasks(projectTasks);
  }, [activeProjectId]);

  // ─── API-mode helpers ─────────────────────────────────────────────
  const refreshProjects = useCallback(async () => {
    if (!isAuthenticated) return;
    if (demoMode) { loadDemoProjects(); return; }
    setLoading(true);
    try {
      const data = await projectService.getProjects();
      setProjects(data.projects);
      if (data.projects.length > 0 && !activeProjectId) {
        setActiveProjectIdState(data.projects[0]._id);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, activeProjectId, demoMode, loadDemoProjects]);

  const refreshTasks = useCallback(async () => {
    if (!activeProjectId) { setTasks([]); return; }
    if (demoMode) { loadDemoTasks(); return; }
    setTasksLoading(true);
    try {
      const data = await taskService.getTasksByProject(activeProjectId);
      setTasks(data.tasks);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setTasksLoading(false);
    }
  }, [activeProjectId, demoMode, loadDemoTasks]);

  // Load projects on auth
  useEffect(() => {
    if (isAuthenticated) {
      refreshProjects();
    } else {
      setProjects([]);
      setTasks([]);
      setActiveProjectIdState('');
    }
  }, [isAuthenticated]);

  // Load tasks when active project changes
  useEffect(() => {
    if (activeProjectId) {
      refreshTasks();
    }
  }, [activeProjectId, refreshTasks]);

  // Socket.io: join/leave project rooms (skip in demo mode)
  useEffect(() => {
    if (demoMode) return;
    if (socket && activeProjectId) {
      socket.emit('join:project', activeProjectId);
      return () => {
        socket.emit('leave:project', activeProjectId);
      };
    }
  }, [socket, activeProjectId, demoMode]);

  // Socket.io: listen for real-time events (skip in demo mode)
  useEffect(() => {
    if (demoMode || !socket) return;

    const handleTaskCreated = ({ task }: { task: Task }) => {
      setTasks(prev => {
        if (prev.some(t => t._id === task._id)) return prev;
        return [...prev, task];
      });
    };

    const handleTaskUpdated = ({ task }: { task: Task }) => {
      setTasks(prev => prev.map(t => (t._id === task._id ? task : t)));
    };

    const handleTaskMoved = ({ taskId, newStatus }: { taskId: string; oldStatus: string; newStatus: string; task: Task }) => {
      setTasks(prev => prev.map(t => (t._id === taskId ? { ...t, status: newStatus as Task['status'] } : t)));
    };

    const handleTaskDeleted = ({ taskId }: { taskId: string }) => {
      setTasks(prev => prev.filter(t => t._id !== taskId));
    };

    const handleProjectUpdated = ({ project }: { project: Project }) => {
      setProjects(prev => prev.map(p => (p._id === project._id ? project : p)));
    };

    socket.on('task:created', handleTaskCreated);
    socket.on('task:updated', handleTaskUpdated);
    socket.on('task:moved', handleTaskMoved);
    socket.on('task:deleted', handleTaskDeleted);
    socket.on('project:updated', handleProjectUpdated);

    return () => {
      socket.off('task:created', handleTaskCreated);
      socket.off('task:updated', handleTaskUpdated);
      socket.off('task:moved', handleTaskMoved);
      socket.off('task:deleted', handleTaskDeleted);
      socket.off('project:updated', handleProjectUpdated);
    };
  }, [socket, demoMode]);

  const setActiveProjectId = (id: string) => {
    setActiveProjectIdState(id);
  };

  // ─── CRUD operations (demo-aware) ────────────────────────────────

  const addTask = async (data: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    dueDate?: string;
    assignee?: string;
  }) => {
    if (!activeProjectId) return;

    if (demoMode) {
      const assigneeMember = data.assignee
        ? (activeProject?.members.find(m => m._id === data.assignee) || null)
        : null;
      const newTask: Task = {
        _id: 'dt_' + Date.now(),
        title: data.title,
        description: data.description || '',
        status: (data.status as Task['status']) || 'todo',
        priority: (data.priority as Task['priority']) || 'medium',
        dueDate: data.dueDate || null,
        project: activeProjectId,
        assignee: assigneeMember,
        createdBy: user as any,
        attachments: [],
        order: tasks.length,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTasks(prev => [...prev, newTask]);
      toast.success('Task created (demo)');
      return;
    }

    try {
      const res = await taskService.createTask({ ...data, project: activeProjectId });
      setTasks(prev => {
        if (prev.some(t => t._id === res.task._id)) return prev;
        return [...prev, res.task];
      });
      toast.success('Task created');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create task');
      throw err;
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    // Optimistic update (works for both modes)
    setTasks(prev => prev.map(t => (t._id === taskId ? { ...t, status: newStatus as Task['status'] } : t)));

    if (demoMode) return;

    try {
      await taskService.updateTaskStatus(taskId, newStatus);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update task');
      refreshTasks();
    }
  };

  const updateTask = async (taskId: string, data: Partial<Task>) => {
    if (demoMode) {
      setTasks(prev => prev.map(t => (t._id === taskId ? { ...t, ...data, updatedAt: new Date().toISOString() } : t)));
      toast.success('Task updated (demo)');
      return;
    }

    try {
      const res = await taskService.updateTask(taskId, data as any);
      setTasks(prev => prev.map(t => (t._id === taskId ? res.task : t)));
      toast.success('Task updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update task');
    }
  };

  const deleteTask = async (taskId: string) => {
    setTasks(prev => prev.filter(t => t._id !== taskId));

    if (demoMode) {
      toast.success('Task deleted (demo)');
      return;
    }

    try {
      await taskService.deleteTask(taskId);
      toast.success('Task deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete task');
      refreshTasks();
    }
  };

  const addProject = async (data: { name: string; description: string }) => {
    if (demoMode) {
      const newProject: Project = {
        _id: 'dp_' + Date.now(),
        name: data.name,
        description: data.description,
        owner: user as any,
        members: [user as any],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setProjects(prev => [...prev, newProject]);
      setActiveProjectIdState(newProject._id);
      toast.success('Project created (demo)');
      return;
    }

    try {
      const res = await projectService.createProject(data);
      setProjects(prev => [...prev, res.project]);
      setActiveProjectIdState(res.project._id);
      toast.success('Project created');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create project');
      throw err;
    }
  };

  const deleteProject = async (id: string) => {
    if (demoMode) {
      setProjects(prev => prev.filter(p => p._id !== id));
      if (activeProjectId === id) {
        const remaining = projects.filter(p => p._id !== id);
        setActiveProjectIdState(remaining.length > 0 ? remaining[0]._id : '');
      }
      setTasks(prev => prev.filter(t => {
        const pid = typeof t.project === 'object' ? t.project._id : t.project;
        return pid !== id;
      }));
      toast.success('Project deleted (demo)');
      return;
    }

    try {
      await projectService.deleteProject(id);
      setProjects(prev => prev.filter(p => p._id !== id));
      if (activeProjectId === id) {
        const remaining = projects.filter(p => p._id !== id);
        setActiveProjectIdState(remaining.length > 0 ? remaining[0]._id : '');
      }
      toast.success('Project deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete project');
    }
  };

  const inviteToProject = async (projectId: string, userId: string) => {
    if (demoMode) {
      const invitedUser = demoUsers.find(u => u._id === userId);
      if (invitedUser) {
        setProjects(prev => prev.map(p => {
          if (p._id !== projectId) return p;
          if (p.members.some(m => m._id === userId)) return p;
          return { ...p, members: [...p.members, invitedUser] };
        }));
        toast.success('User invited (demo)');
      }
      return;
    }

    try {
      const res = await projectService.inviteUser(projectId, userId);
      setProjects(prev => prev.map(p => (p._id === projectId ? res.project : p)));
      toast.success('User invited to project');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to invite user');
      throw err;
    }
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        tasks,
        activeProject,
        loading,
        tasksLoading,
        setActiveProjectId,
        addTask,
        updateTaskStatus,
        updateTask,
        deleteTask,
        addProject,
        deleteProject,
        inviteToProject,
        refreshProjects,
        refreshTasks,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};
