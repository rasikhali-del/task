import React, { useState } from 'react';
import { MainLayout } from '@/components/MainLayout';
import { Board } from '@/components/Board';
import { useProject } from '@/contexts/ProjectContext';
import { Button } from '@/components/ui/button';
import { Users, Plus, Loader2, UserPlus } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authService } from '@/services/authService';
import { useAuth } from '@/contexts/AuthContext';
import { demoUsers } from '@/lib/demo-data';
import { toast } from 'sonner';

const DashboardPage: React.FC = () => {
  const { activeProject, loading, inviteToProject } = useProject();
  const { demoMode } = useAuth();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      if (demoMode) {
        // Search demo users locally
        const memberIds = activeProject?.members.map(m => m._id) || [];
        const results = demoUsers.filter(u =>
          !memberIds.includes(u._id) &&
          (u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()))
        );
        setSearchResults(results);
      } else {
        const data = await authService.searchUsers(q);
        const memberIds = activeProject?.members.map(m => m._id) || [];
        setSearchResults(data.users.filter((u: any) => !memberIds.includes(u._id)));
      }
    } catch {
      toast.error('Search failed');
    } finally {
      setSearching(false);
    }
  };

  const handleInvite = async (userId: string) => {
    if (!activeProject) return;
    try {
      await inviteToProject(activeProject._id, userId);
      setSearchResults(prev => prev.filter(u => u._id !== userId));
    } catch {
      // error handled in context
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading projects...</p>
        </div>
      </MainLayout>
    );
  }

  if (!activeProject) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <div className="bg-muted/50 p-6 rounded-full mb-4">
            <Users className="h-12 w-12 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">No active project</h2>
          <p className="text-muted-foreground mb-6 max-w-md">
            Select a project from the sidebar or create a new one to get started with your Kanban board.
          </p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="flex flex-col h-full space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight">{activeProject.name}</h1>
            <p className="text-muted-foreground max-w-2xl leading-relaxed">
              {activeProject.description}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex -space-x-3 overflow-hidden p-1">
              <TooltipProvider>
                {activeProject.members.map((member) => (
                  <Tooltip key={member._id}>
                    <TooltipTrigger asChild>
                      <Avatar className="h-9 w-9 border-2 border-background ring-2 ring-transparent hover:ring-primary transition-all cursor-pointer">
                        <AvatarImage src={member.avatar} alt={member.name} />
                        <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{member.name}</p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </TooltipProvider>
              <Button 
                variant="outline" 
                size="icon" 
                className="h-9 w-9 rounded-full border-dashed bg-background hover:bg-muted"
                onClick={() => setInviteOpen(true)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            <DashboardSeparator orientation="vertical" className="h-8 hidden md:block" />
            
            <Button size="sm" onClick={() => setInviteOpen(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          </div>
        </header>

        <DashboardSeparator />

        <div className="flex-1 overflow-hidden min-h-0">
          <Board />
        </div>
      </div>

      {/* Invite Member Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Member to {activeProject.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Search by name or email</Label>
              <Input
                placeholder="Type to search users..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {searching && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              )}
              {searchResults.map((u) => (
                <div key={u._id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={u.avatar} />
                      <AvatarFallback>{u.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleInvite(u._id)}>
                    Invite
                  </Button>
                </div>
              ))}
              {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-4">No users found</p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

const DashboardSeparator = ({ orientation = 'horizontal', className = '' }: { orientation?: 'horizontal' | 'vertical'; className?: string }) => {
  if (orientation === 'vertical') {
    return <div className={`w-[1px] bg-border ${className}`} />;
  }
  return <div className={`h-[1px] bg-border w-full ${className}`} />;
};

export default DashboardPage;
