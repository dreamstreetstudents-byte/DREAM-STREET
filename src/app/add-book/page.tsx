import AddBookForm from '@/components/books/add-book-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function AddBookPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Add a New Book</CardTitle>
            <CardDescription>Fill out the details below to add a new book to the library catalog.</CardDescription>
          </CardHeader>
          <CardContent>
            <AddBookForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
