'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { ref, onValue, off, query, orderByChild, equalTo } from 'firebase/database';
import { db } from '@/lib/firebase';
import type { Loan } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format, parseISO, isPast } from 'date-fns';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, BookOpen } from "lucide-react";

export default function MyLoansClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }

    const loansQuery = query(ref(db, 'loans'), orderByChild('userId'), equalTo(user.uid));
    
    const listener = onValue(loansQuery, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loansList: Loan[] = Object.values(data);
        loansList.sort((a, b) => new Date(b.borrowedDate).getTime() - new Date(a.borrowedDate).getTime());
        setLoans(loansList);
      } else {
        setLoans([]);
      }
      setLoading(false);
    });

    return () => {
      off(ref(db, 'loans'), 'value', listener);
    };
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-12 bg-muted rounded-md animate-pulse" />
        ))}
      </div>
    );
  }

  if (!user) {
     return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Access Denied</AlertTitle>
        <AlertDescription>
          You must be logged in to view your loans. <Link href="/login" className="font-bold text-primary hover:underline">Login here</Link>.
        </AlertDescription>
      </Alert>
    );
  }

  if (loans.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg">
        <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-medium text-foreground">No loans yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">You haven't borrowed any books. Start exploring the catalog!</p>
        <Button onClick={() => router.push('/')} className="mt-6">Browse Books</Button>
      </div>
    );
  }
  
  const getStatus = (loan: Loan): { text: string; variant: "default" | "secondary" | "destructive" | "outline"; isOverdue: boolean } => {
    if (loan.returnedDate) {
      return { text: 'Returned', variant: 'secondary', isOverdue: false };
    }
    if (isPast(parseISO(loan.dueDate))) {
      return { text: 'Overdue', variant: 'destructive', isOverdue: true };
    }
    return { text: 'On Loan', variant: 'default', isOverdue: false };
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Book Title</TableHead>
            <TableHead>Borrowed</TableHead>
            <TableHead>Due</TableHead>
            <TableHead>Returned</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loans.map((loan) => {
            const status = getStatus(loan);
            return (
              <TableRow key={loan.id}>
                <TableCell className="font-medium">{loan.bookTitle}</TableCell>
                <TableCell>{format(parseISO(loan.borrowedDate), 'MMM d, yyyy')}</TableCell>
                <TableCell className={status.isOverdue ? 'text-destructive font-medium' : ''}>
                  {format(parseISO(loan.dueDate), 'MMM d, yyyy')}
                </TableCell>
                <TableCell>
                  {loan.returnedDate ? format(parseISO(loan.returnedDate), 'MMM d, yyyy') : '—'}
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={status.variant} className={status.variant === 'default' ? 'bg-accent text-accent-foreground' : ''}>
                    {status.text}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
