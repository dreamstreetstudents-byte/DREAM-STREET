'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import IssueBookForm from "./issue-book-form";

interface IssueBookDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  selectedBookId: string;
}

export default function IssueBookDialog({ isOpen, onOpenChange, selectedBookId }: IssueBookDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Issue Book</DialogTitle>
          <DialogDescription>
            Select a student to loan this book to. The loan period is 2 weeks.
          </DialogDescription>
        </DialogHeader>
        <div className="pt-4">
          <IssueBookForm selectedBookId={selectedBookId} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
