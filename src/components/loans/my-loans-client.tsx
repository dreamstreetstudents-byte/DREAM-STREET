'use client';

import { useRouter } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, BookOpen } from "lucide-react";
import { Button } from '../ui/button';

export default function MyLoansClient() {
  const router = useRouter();

  return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Authentication Disabled</AlertTitle>
        <AlertDescription>
          This feature requires you to be logged in.
        </AlertDescription>
      </Alert>
  );
}
