import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function IssueBookPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Issue a Book</CardTitle>
          <CardDescription>Issue a book to a library member.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Issue book form will be here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
