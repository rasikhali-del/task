import React from 'react';
import { MainLayout } from '@/components/MainLayout';
import { Board } from '@/components/Board';
import { useProject } from '@/contexts/ProjectContext';
import { Button } from '@/components/ui/button';
import { Users, Plus, Share2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const DashboardPage: React.FC = () => {
  const { activeProject } = useProject();

  if (!activeProject) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <h2 className="text-2xl font-bold mb-2">No active project</h2>
          <p className="text-muted-foreground mb-6">Select a project from the sidebar or create a new one.</p>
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
                  <Tooltip key={member.id}>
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
                onClick={() => {}}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            <Separator orientation="vertical" className="h-8 hidden md:block" />
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="hidden md:flex" onClick={() => {}}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button size="sm" onClick={() => {}}>
                <Users className="mr-2 h-4 w-4" />
                Manage Team
              </Button>
            </div>
          </div>
        </header>

        <Separator />

        <div className="flex-1 overflow-hidden min-h-0">
          <Board />
        </div>
      </div>
    </MainLayout>
  );
};

const Separator = ({ orientation = 'horizontal', className = '' }: { orientation?: 'horizontal' | 'vertical', className?: string }) => {
  if (orientation === 'vertical') {
    return <div className={`w-[1px] bg-border ${className}`} />;
  }
  return <div className={`h-[1px] bg-border w-full ${className}`} />;
};

export default DashboardPage;
