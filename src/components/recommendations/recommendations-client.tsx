'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { getBookRecommendations, type BookRecommendationsOutput } from '@/ai/flows/book-recommendations';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Bot, Wand2, Quote } from "lucide-react";
import { Skeleton } from '../ui/skeleton';

export default function RecommendationsClient() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<BookRecommendationsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetRecommendations = async () => {
    if (!user) {
      toast({ title: 'Authentication Required', description: 'Please log in to get recommendations.', variant: 'destructive' });
      router.push('/login');
      return;
    }

    setLoading(true);
    setError(null);
    setRecommendations(null);

    try {
      const result = await getBookRecommendations({ userId: user.uid });
      // In a real app, you would fetch full book details here using the bookId
      // For this demo, we'll use the data from the AI.
      if (!result || !result.recommendations || result.recommendations.length === 0) {
        setError("Our AI couldn't find any recommendations for you at this time. Try borrowing some books!");
      } else {
        setRecommendations(result);
      }
    } catch (e) {
      console.error(e);
      setError('An error occurred while generating recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  if (authLoading) {
    return <Skeleton className="h-48 w-full" />;
  }
  
  if (!user) {
     return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Access Denied</AlertTitle>
        <AlertDescription>
          You must be logged in to get recommendations. <Link href="/login" className="font-bold text-primary hover:underline">Login here</Link>.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div>
      <div className="flex justify-center mb-8">
        <Button onClick={handleGetRecommendations} disabled={loading} size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
          {loading ? (
            <>
              <Bot className="mr-2 h-5 w-5 animate-spin" />
              Thinking...
            </>
          ) : (
            <>
              <Wand2 className="mr-2 h-5 w-5" />
              Generate My Recommendations
            </>
          )}
        </Button>
      </div>

      {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertTitle>Oops!</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardHeader><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /></CardHeader><CardContent><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))}
        </div>
      )}

      {recommendations && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.recommendations.map((rec) => (
            <Card key={rec.bookId} className="flex flex-col">
              <CardHeader>
                <CardTitle className="font-headline">{rec.title}</CardTitle>
                <CardDescription>{rec.author}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                 <div className="flex items-start space-x-3 text-sm text-muted-foreground bg-secondary p-4 rounded-md border">
                    <Quote className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                    <p className="italic">{rec.reason}</p>
                 </div>
              </CardContent>
              <CardFooter>
                 <Button className="w-full" variant="outline" onClick={() => router.push('/')}>Find in Catalog</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {!loading && !recommendations && !error && (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <Wand2 className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium text-foreground">Ready for a new adventure?</h3>
          <p className="mt-1 text-sm text-muted-foreground">Click the button above to get personalized book recommendations.</p>
        </div>
      )}
    </div>
  );
}
