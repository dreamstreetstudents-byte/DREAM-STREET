import RecommendationsClient from "@/components/recommendations/recommendations-client";

export default function RecommendationsPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">Just For You</h1>
        <p className="text-muted-foreground mt-2">Discover your next favorite book with recommendations based on your reading history.</p>
      </header>
      <RecommendationsClient />
    </div>
  );
}
