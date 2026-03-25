import { ReactNode } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { useApp } from '@/context/AppContext';
import { ExpertChatbot } from '@/components/ExpertChatbot';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user } = useApp();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b bg-card/80 backdrop-blur-sm px-4 sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                🔥 {user.streak} day streak
              </span>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                {user.name.charAt(0)}
              </div>
            </div>
          </header>
          <main className="flex-1 p-6 gradient-mesh overflow-auto">
            {children}
          </main>
          <ExpertChatbot />
        </div>
      </div>
    </SidebarProvider>
  );
}
