import React, { createContext, useContext, useState, useEffect } from 'react';
import { Project, Task, User, Status } from '@/types/project';
import { mockProjects, mockTasks, currentUser } from '@/lib/mock-data';

interface ProjectContextType {
  projects: Project[];
  tasks: Task[];
  activeProject: Project | null;
  setActiveProjectId: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'comments' | 'activities'>) => void;
  updateTaskStatus: (taskId: string, newStatus: Status) => void;
  deleteTask: (taskId: string) => void;
  addComment: (taskId: string, commentText: string) => void;
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [activeProjectId, setActiveProjectId] = useState<string>(mockProjects[0].id);

  const activeProject = projects.find(p => p.id === activeProjectId) || null;

  const addTask = (taskData: Omit<Task, 'id' | 'comments' | 'activities'>) => {
    const newTask: Task = {
      ...taskData,
      id: `t${Date.now()}`,
      comments: [],
      activities: [
        {
          id: `a${Date.now()}`,
          userId: currentUser.id,
          userName: currentUser.name,
          action: 'created',
          target: 'task',
          createdAt: new Date().toISOString(),
        }
      ],
    };
    setTasks(prev => [...prev, newTask]);
  };

  const updateTaskStatus = (taskId: string, newStatus: Status) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          status: newStatus,
          activities: [
            ...task.activities,
            {
              id: `a${Date.now()}`,
              userId: currentUser.id,
              userName: currentUser.name,
              action: 'moved to',
              target: newStatus,
              createdAt: new Date().toISOString(),
            }
          ]
        };
      }
      return task;
    }));
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const addComment = (taskId: string, commentText: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          comments: [
            ...task.comments,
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
      }
      return task;
    }));
  };

  const addProject = (projectData: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = {
      ...projectData,
      id: `p${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setProjects(prev => [...prev, newProject]);
    setActiveProjectId(newProject.id);
  };

  return (
    <ProjectContext.Provider value={{
      projects,
      tasks,
      activeProject,
      setActiveProjectId,
      addTask,
      updateTaskStatus,
      deleteTask,
      addComment,
      addProject,
    }}>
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
