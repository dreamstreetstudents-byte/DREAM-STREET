'use client';

import { useState } from 'react';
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
  const router = useRouter();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<BookRecommendationsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetRecommendations = async () => {
    toast({ title: 'Authentication Disabled', description: 'Please enable authentication to get recommendations.', variant: 'destructive' });
  };
  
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
      
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Authentication Disabled</AlertTitle>
        <AlertDescription>
          This feature requires you to be logged in to get recommendations.
        </AlertDescription>
      </Alert>
    </div>
  );
}
