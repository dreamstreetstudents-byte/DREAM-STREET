'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import {
  Book,
  BookCopy,
  PlusCircle,
  LogIn,
  LogOut,
  Home,
  Sparkles,
  User,
  Library,
  BookUp,
  FileText,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const AppSidebar = () => {
  const { state } = useSidebar();
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/');
  };

  const isCollapsed = state === 'collapsed';

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Logo isCollapsed={isCollapsed} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Home"
              isActive={pathname === '/'}
              onClick={() => router.push('/')}
            >
              <Home />
              <span>Home</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {user && (
            <>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Book Section"
                  isActive={pathname === '/book-section'}
                  onClick={() => router.push('/book-section')}
                >
                  <Library />
                  <span>Book Section</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Issue Book"
                  isActive={pathname === '/issue-book'}
                  onClick={() => router.push('/issue-book')}
                >
                  <BookUp />
                  <span>Issue Book</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Reports"
                  isActive={pathname === '/reports'}
                  onClick={() => router.push('/reports')}
                >
                  <FileText />
                  <span>Reports</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="My Loans"
                  isActive={pathname === '/my-loans'}
                  onClick={() => router.push('/my-loans')}
                >
                  <BookCopy />
                  <span>My Loans</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Recommendations"
                  isActive={pathname === '/recommendations'}
                  onClick={() => router.push('/recommendations')}
                >
                  <Sparkles />
                  <span>For You</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Add Book"
                  isActive={pathname === '/add-book'}
                  onClick={() => router.push('/add-book')}
                >
                  <PlusCircle />
                  <span>Add Book</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          )}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
        {loading ? (
          <div className="flex items-center gap-2 p-2">
            <div className="h-8 w-8 bg-muted-foreground/20 rounded-full animate-pulse" />
            {!isCollapsed && <div className="h-4 w-20 bg-muted-foreground/20 rounded-md animate-pulse" />}
          </div>
        ) : user ? (
          <div className="p-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <div className="flex items-center gap-3 w-full p-2">
                  <Avatar className="h-8 w-8">
                     <AvatarImage src={user.photoURL ?? undefined} />
                     <AvatarFallback>{getInitials(userProfile?.displayName || user.email)}</AvatarFallback>
                  </Avatar>
                  {!isCollapsed && 
                    <div className="flex flex-col truncate">
                      <span className="font-semibold text-sm truncate">{userProfile?.displayName || 'User'}</span>
                      <span className="text-xs text-muted-foreground truncate">{user.email}</span>
                    </div>
                  }
                </div>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Logout" onClick={handleSignOut}>
                  <LogOut />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </div>
        ) : (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Login"
                onClick={() => router.push('/login')}
              >
                <LogIn />
                <span>Login</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
