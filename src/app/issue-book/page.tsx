import IssueBookForm from '@/components/loans/issue-book-form';
import IssuedBooksList from '@/components/loans/issued-books-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function IssueBookPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Issue a Book</CardTitle>
              <CardDescription>Select a student and a book to create a loan record.</CardDescription>
            </CardHeader>
            <CardContent>
              <IssueBookForm />
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2">
           <Card>
            <CardHeader>
              <CardTitle>Currently Issued Books</CardTitle>
              <CardDescription>A real-time list of all books currently on loan.</CardDescription>
            </CardHeader>
            <CardContent>
              <IssuedBooksList />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
