'use client';

import { NavigationSidebar } from '../components/navigation-sidebar';
import { SocketProvider } from '../components/socket-provider';

export default function CampusLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-layout">
      <NavigationSidebar />
      <div className="main-content">
        <SocketProvider>
          {children}
        </SocketProvider>
      </div>
    </div>
  );
}
