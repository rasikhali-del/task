import React, { useState } from 'react';
import { MainLayout } from '@/components/MainLayout';
import { useProject } from '@/contexts/ProjectContext';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/authService';
import { demoUsers } from '@/lib/demo-data';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Mail, ShieldCheck, MoreHorizontal, UserPlus, Loader2, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const TeamPage: React.FC = () => {
  const { activeProject, inviteToProject } = useProject();
  const { user, demoMode } = useAuth();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const members = activeProject?.members || [];

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      if (demoMode) {
        const memberIds = members.map(m => m._id);
        const results = demoUsers.filter(u =>
          !memberIds.includes(u._id) &&
          (u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()))
        );
        setSearchResults(results);
      } else {
        const data = await authService.searchUsers(q);
        const memberIds = members.map(m => m._id);
        setSearchResults(data.users.filter((u: any) => !memberIds.includes(u._id)));
      }
    } catch { toast.error('Search failed'); }
    finally { setSearching(false); }
  };

  const handleInvite = async (userId: string) => {
    if (!activeProject) return;
    try {
      await inviteToProject(activeProject._id, userId);
      setSearchResults(prev => prev.filter(u => u._id !== userId));
    } catch { /* handled in context */ }
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Team Members</h1>
            <p className="text-muted-foreground">
              {activeProject
                ? `Manage your team for "${activeProject.name}".`
                : 'Select a project to see team members.'}
            </p>
          </div>
          {activeProject && (
            <Button onClick={() => setInviteOpen(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          )}
        </div>

        {members.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((member) => (
              <Card key={member._id} className="overflow-hidden hover:shadow-md transition-shadow">
                <CardHeader className="p-6 pb-2">
                  <div className="flex justify-between items-start">
                    <Avatar className="h-16 w-16 border-2 border-background shadow-sm">
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Button variant="ghost" size="icon" onClick={() => {}}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6 pt-2">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-bold">{member.name}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {member.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {activeProject?.owner?._id === member._id ? (
                        <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 flex items-center gap-1">
                          <Crown className="h-3 w-3" />
                          Owner
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3" />
                          Member
                        </Badge>
                      )}
                      {member._id === user?._id && (
                        <Badge variant="outline">You</Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-muted-foreground">No team members to display. Select a project first.</p>
          </div>
        )}
      </div>

      {/* Invite Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Search by name or email</Label>
              <Input placeholder="Type to search users..." value={searchQuery} onChange={(e) => handleSearch(e.target.value)} />
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {searching && <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>}
              {searchResults.map((u) => (
                <div key={u._id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8"><AvatarImage src={u.avatar} /><AvatarFallback>{u.name?.charAt(0)}</AvatarFallback></Avatar>
                    <div><p className="text-sm font-medium">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleInvite(u._id)}>Invite</Button>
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

export default TeamPage;
