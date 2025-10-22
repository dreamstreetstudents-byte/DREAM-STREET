import IssueBookForm from '@/components/books/issue-book-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function IssueBookPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Issue a Book</CardTitle>
            <CardDescription>Select a student and a book to create a new loan record.</CardDescription>
          </CardHeader>
          <CardContent>
            <IssueBookForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
