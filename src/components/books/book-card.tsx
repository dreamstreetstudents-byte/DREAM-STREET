'use client';

import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Book } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import IssueBookDialog from './issue-book-dialog';

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isIssueDialogOpen, setIssueDialogOpen] = useState(false);


  return (
    <>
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
          <p className="text-xs text-muted-foreground mt-1"># {book.bookNumber}</p>
          <p className="text-sm text-muted-foreground mt-2 line-clamp-3 flex-grow">{book.description}</p>
        </CardContent>
        <CardFooter className="p-4 pt-0">
           <Button onClick={() => setIssueDialogOpen(true)} className="w-full" disabled={!book.isAvailable}>
              Issue Book
            </Button>
        </CardFooter>
      </Card>
      <IssueBookDialog
        isOpen={isIssueDialogOpen}
        onOpenChange={setIssueDialogOpen}
        selectedBookId={book.id}
      />
    </>
  );
}
