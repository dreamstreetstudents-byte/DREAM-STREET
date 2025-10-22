import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Reports</CardTitle>
          <CardDescription>View library usage reports.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Reports will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
