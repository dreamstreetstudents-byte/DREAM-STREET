'use client';

import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Book, Loan } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { ref, update, push, set } from 'firebase/database';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { add } from 'date-fns';

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleBorrow = async () => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to borrow a book.',
        variant: 'destructive',
      });
      router.push('/login');
      return;
    }

    const loanRef = push(ref(db, 'loans'));
    const loanId = loanRef.key;
    if (!loanId) {
      toast({ title: 'Error', description: 'Could not generate loan ID.', variant: 'destructive' });
      return;
    }

    const borrowedDate = new Date();
    const dueDate = add(borrowedDate, { days: 14 });

    const newLoan: Loan = {
      id: loanId,
      userId: user.uid,
      bookId: book.id,
      bookTitle: book.title,
      borrowedDate: borrowedDate.toISOString(),
      dueDate: dueDate.toISOString(),
    };

    const updates: { [key: string]: any } = {};
    updates[`/books/${book.id}/isAvailable`] = false;
    updates[`/books/${book.id}/borrowedBy`] = user.uid;
    updates[`/books/${book.id}/loanId`] = loanId;
    updates[`/loans/${loanId}`] = newLoan;
    updates[`/users/${user.uid}/loans/${loanId}`] = true;

    try {
      await update(ref(db), updates);
      toast({
        title: 'Success!',
        description: `You've borrowed "${book.title}". It's due in 14 days.`,
      });
    } catch (error) {
      console.error('Error borrowing book:', error);
      toast({ title: 'Error', description: 'Failed to borrow the book.', variant: 'destructive' });
    }
  };

  const handleReturn = async () => {
    if (!user || !book.loanId) {
      toast({ title: 'Error', description: 'Could not process return.', variant: 'destructive' });
      return;
    }

    const updates: { [key: string]: any } = {};
    updates[`/books/${book.id}/isAvailable`] = true;
    updates[`/books/${book.id}/borrowedBy`] = null;
    updates[`/books/${book.id}/loanId`] = null;
    updates[`/loans/${book.loanId}/returnedDate`] = new Date().toISOString();
    // We keep the loan record for history, so we don't delete from user loans

    try {
      await update(ref(db), updates);
      toast({
        title: 'Book Returned',
        description: `Thank you for returning "${book.title}".`,
      });
    } catch (error) {
      console.error('Error returning book:', error);
      toast({ title: 'Error', description: 'Failed to return the book.', variant: 'destructive' });
    }
  };

  const isBorrowedByCurrentUser = user && book.borrowedBy === user.uid;

  return (
    <Card className="flex flex-col overflow-hidden h-full group transition-all duration-300 hover:shadow-lg hover:border-primary/50">
      <CardHeader className="p-0 relative">
        <Image
          src={book.coverImageUrl}
          alt={`Cover of ${book.title}`}
          data-ai-hint={book.coverImageHint}
          width={400}
          height={600}
          className="object-cover w-full h-64 transition-transform duration-300 group-hover:scale-105"
        />
        <Badge
          className="absolute top-2 right-2"
          variant={book.isAvailable ? 'default' : 'destructive'}
          style={book.isAvailable ? { backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' } : {}}
        >
          {book.isAvailable ? 'Available' : 'On Loan'}
        </Badge>
      </CardHeader>
      <CardContent className="p-4 flex-grow flex flex-col">
        <CardTitle className="font-headline text-lg leading-tight mb-1 truncate">{book.title}</CardTitle>
        <p className="text-sm text-muted-foreground truncate">{book.author}</p>
        <p className="text-sm text-muted-foreground mt-2 line-clamp-3 flex-grow">{book.description}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        {isBorrowedByCurrentUser ? (
          <Button onClick={handleReturn} variant="outline" className="w-full">Return Book</Button>
        ) : (
          <Button onClick={handleBorrow} disabled={!book.isAvailable || loading} className="w-full bg-primary hover:bg-primary/90">
            {book.isAvailable ? 'Borrow' : 'Unavailable'}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
