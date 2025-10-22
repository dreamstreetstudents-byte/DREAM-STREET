import LoanHistory from "@/components/reports/loan-history";

export default function ReportsPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">Loan History</h1>
        <p className="text-muted-foreground mt-2">View, search, and manage all past and present loan records.</p>
      </header>
      <LoanHistory />
    </div>
  );
}
