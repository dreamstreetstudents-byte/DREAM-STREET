import { BookHeart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  isCollapsed?: boolean;
}

export function Logo({ className, isCollapsed = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <BookHeart className="h-8 w-8 text-primary" />
      {!isCollapsed && (
        <h1 className="font-headline text-xl font-bold text-primary whitespace-nowrap">
          LoanStar Library
        </h1>
      )}
    </div>
  );
}
