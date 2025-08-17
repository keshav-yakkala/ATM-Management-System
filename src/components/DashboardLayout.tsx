
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Menu } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminMenuItems = [
    { title: 'Dashboard', icon: '📊', path: '/admin' },
    { title: 'ATMs Status', icon: '🏧', path: '/admin/atms' },
    { title: 'Maintenance', icon: '🔧', path: '/admin/maintenance' },
    { title: 'AI Predictions', icon: '🤖', path: '/admin/predictions' },
    { title: 'Alerts', icon: '🔔', path: '/admin/alerts' },
    { title: 'Settings', icon: '⚙️', path: '/admin/settings' },
  ];

  const userMenuItems = [
    { title: 'Dashboard', icon: '📊', path: '/dashboard' },
    { title: 'Find ATM', icon: '🔍', path: '/find-atm' },
    { title: 'Transactions', icon: '📝', path: '/transactions' },
    { title: 'Notifications', icon: '🔔', path: '/notifications' },
    { title: 'Settings', icon: '⚙️', path: '/settings' },
  ];

  const menuItems = user?.role === 'admin' ? adminMenuItems : userMenuItems;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar>
          <SidebarHeader className="flex items-center justify-center py-4">
            <div className="flex items-center space-x-2 px-2">
              <div className="rounded-full bg-finBlue-600 p-2">
                <span className="text-white font-bold text-lg">ATM</span>
              </div>
              <div>
                <h1 className="font-bold text-lg">Smart Manager</h1>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>{user?.role === 'admin' ? 'Admin Controls' : 'User Menu'}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.path}>
                      <SidebarMenuButton>
                        <Link to={item.path} className="flex items-center space-x-2 w-full">
                          <span className="text-xl">{item.icon}</span>
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <div className="p-4 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback className="bg-finBlue-100 text-finBlue-800">
                      {user?.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.role}</p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleLogout}
                  className="hover:bg-red-100 hover:text-red-700"
                >
                  Logout
                </Button>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          <header className="bg-white dark:bg-gray-800 border-b p-4 flex items-center justify-between">
            <SidebarTrigger>
              <Button variant="ghost" size="sm">
                <Menu className="h-5 w-5" />
              </Button>
            </SidebarTrigger>
            <div className="text-right">
              <h2 className="text-sm font-medium">
                {user?.role === 'admin' ? 'Admin Dashboard' : 'ATM Finder'}
              </h2>
              <p className="text-xs text-muted-foreground">
                {new Date().toLocaleDateString()}
              </p>
            </div>
          </header>
          
          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;
