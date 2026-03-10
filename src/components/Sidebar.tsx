import React from 'react';
import { LayoutDashboard, CheckSquare, Plus, Folders, Users, LogOut, Layout } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useProject } from '@/contexts/ProjectContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export const Sidebar: React.FC = () => {
  const { projects, activeProject, setActiveProjectId, addProject } = useProject();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [newProjectName, setNewProjectName] = React.useState('');
  const [newProjectDesc, setNewProjectDesc] = React.useState('');
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      try {
        await addProject({
          name: newProjectName,
          description: newProjectDesc,
        });
        setNewProjectName('');
        setNewProjectDesc('');
        setIsDialogOpen(false);
        navigate('/dashboard');
      } catch {
        // error is handled in context
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' },
    { icon: CheckSquare, label: 'My Tasks', to: '/tasks' },
    { icon: Users, label: 'Team', to: '/team' },
  ];

  return (
    <aside className="w-64 border-r bg-card flex flex-col h-screen sticky top-0">
      <div className="h-16 flex items-center px-6 border-b shrink-0">
        <Layout className="h-6 w-6 text-primary mr-2" />
        <span className="text-xl font-bold tracking-tight">ProBoard</span>
      </div>

      <ScrollArea className="flex-1 p-4">
        <nav className="space-y-6">
          <div>
            <h3 className="px-2 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Main Menu
            </h3>
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.label}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                        isActive 
                          ? "bg-primary text-primary-foreground" 
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center justify-between px-2 mb-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Projects
              </h3>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-5 w-5">
                    <Plus className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Project</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateProject} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Project Name</Label>
                      <Input 
                        id="name" 
                        value={newProjectName} 
                        onChange={(e) => setNewProjectName(e.target.value)}
                        placeholder="e.g. Website Overhaul"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea 
                        id="description" 
                        value={newProjectDesc} 
                        onChange={(e) => setNewProjectDesc(e.target.value)}
                        placeholder="Short summary of the project"
                      />
                    </div>
                    <Button type="submit" className="w-full">Create Project</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <ul className="space-y-1">
              {projects.map((project) => (
                <li key={project._id}>
                  <button
                    onClick={() => {
                      setActiveProjectId(project._id);
                      navigate('/dashboard');
                    }}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left",
                      activeProject?._id === project._id
                        ? "bg-accent text-accent-foreground border-l-4 border-primary rounded-l-none"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Folders className="h-4 w-4 shrink-0" />
                    <span className="truncate">{project.name}</span>
                  </button>
                </li>
              ))}
              {projects.length === 0 && (
                <li className="px-3 py-2 text-xs text-muted-foreground italic">
                  No projects yet. Create one!
                </li>
              )}
            </ul>
          </div>
        </nav>
      </ScrollArea>

      <div className="p-4 border-t space-y-2">
        <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive/80 hover:bg-destructive/10" onClick={handleLogout}>
          <LogOut className="mr-3 h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
};
