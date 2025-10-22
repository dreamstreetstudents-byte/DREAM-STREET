'use client';

import { useState, useEffect, useMemo } from 'react';
import { ref, onValue, off, set } from 'firebase/database';
import { db } from '@/lib/firebase';
import type { Book } from '@/lib/types';
import BookCard from './book-card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Search } from 'lucide-react';
import { Button } from '../ui/button';
import { useRouter } from 'next/navigation';

export default function BookCatalog() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const booksRef = ref(db, 'books');
    const listener = onValue(booksRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const booksList: Book[] = Object.keys(data).map(key => ({
          id: key,
          ...data[key],
        }));
        setBooks(booksList);
      } else {
        setBooks([]);
      }
      setLoading(false);
    });

    return () => {
      off(booksRef, 'value', listener);
    };
  }, []);

  const filteredBooks = useMemo(() => {
    return books
      .filter(book => {
        if (showAvailableOnly && !book.isAvailable) {
          return false;
        }
        if (searchTerm.trim() === '') {
          return true;
        }
        const lowercasedTerm = searchTerm.toLowerCase();
        return (
          book.title.toLowerCase().includes(lowercasedTerm) ||
          book.author.toLowerCase().includes(lowercasedTerm)
        );
      });
  }, [books, searchTerm, showAvailableOnly]);

  if (loading) {
    return (
      <div>
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <Skeleton className="h-10 w-full md:w-1/2 lg:w-1/3" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-[420px] rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative w-full md:w-1/2 lg:w-1/3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by title or author..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="available-only"
            checked={showAvailableOnly}
            onCheckedChange={setShowAvailableOnly}
          />
          <Label htmlFor="available-only">Show available only</Label>
        </div>
      </div>

      {filteredBooks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredBooks.map(book => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <h2 className="font-headline text-2xl font-semibold">No Books Found</h2>
          <p className="text-muted-foreground mt-2">
            {books.length === 0 
              ? "There are no books in the library yet. Be the first to add one!"
              : "Try adjusting your search or filter."
            }
          </p>
           {books.length === 0 && (
            <Button onClick={() => router.push('/add-book')} className="mt-4">
              Add a Book
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
