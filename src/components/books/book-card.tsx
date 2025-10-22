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
import { db } from '@/lib/firebase';
import { ref, remove } from 'firebase/database';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreVertical, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';


interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  const { toast } = useToast();
  const [isIssueDialogOpen, setIssueDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDeleteBook = async () => {
    if (!book.isAvailable) {
        toast({
            title: "Cannot Delete Book",
            description: "This book is currently on loan and cannot be deleted.",
            variant: "destructive",
        });
        return;
    }

    try {
        const bookRef = ref(db, `books/${book.id}`);
        await remove(bookRef);
        toast({
            title: "Book Deleted",
            description: `"${book.title}" has been removed from the library.`,
        });
        setDeleteDialogOpen(false);
    } catch (error) {
        console.error("Delete book error:", error);
        toast({
            title: "Error",
            description: "Failed to delete the book. Please try again.",
            variant: "destructive",
        });
    }
  };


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
        <CardFooter className="p-4 pt-0 flex items-center justify-between">
           <Button onClick={() => setIssueDialogOpen(true)} className="w-full" disabled={!book.isAvailable}>
              Issue Book
            </Button>
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0 ml-2">
                  <MoreVertical className="h-5 w-5" />
                  <span className="sr-only">More options</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={!book.isAvailable}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete Book</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </CardFooter>
      </Card>
      <IssueBookDialog
        isOpen={isIssueDialogOpen}
        onOpenChange={setIssueDialogOpen}
        selectedBookId={book.id}
      />
       <Dialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the book
              "{book.title}" from the library catalog.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDeleteBook}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
