import MyLoansClient from "@/components/loans/my-loans-client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function MyLoansPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">My Loans</CardTitle>
          <CardDescription>Here is a record of your current and past book loans.</CardDescription>
        </CardHeader>
        <CardContent>
          <MyLoansClient />
        </CardContent>
      </Card>
    </div>
  );
}
