'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/logo';
import {
  BookCopy,
  PlusCircle,
  Home,
  Sparkles,
  Library,
  BookUp,
  FileText,
  UserPlus,
} from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

const AppSidebar = () => {
  const { state } = useSidebar();
  const router = useRouter();
  const pathname = usePathname();

  const isCollapsed = state === 'collapsed';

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
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Add Student"
              isActive={pathname === '/add-student'}
              onClick={() => router.push('/add-student')}
            >
              <UserPlus />
              <span>Add Student</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        {/* Footer content can go here if needed */}
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
