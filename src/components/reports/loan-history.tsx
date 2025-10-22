'use client';

import { useState, useEffect, useMemo } from 'react';
import { ref, onValue, off, remove, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import { format, parseISO } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useToast } from '@/hooks/use-toast';
import { Search, MoreHorizontal, Edit, Trash2, CalendarIcon, FileX, Info, Undo } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '../ui/skeleton';
import type { Loan } from '@/lib/types';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';

function EditLoanForm({ loan, onFinished }: { loan: Loan; onFinished: () => void; }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({ ...loan });
  const [dueDate, setDueDate] = useState<Date | undefined>(parseISO(loan.dueDate));
  const [returnedDate, setReturnedDate] = useState<Date | undefined>(loan.returnedDate ? parseISO(loan.returnedDate) : undefined);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const loanRef = ref(db, `loans/${loan.id}`);
    try {
      const updates: Partial<Loan> = {
        dueDate: dueDate ? format(dueDate, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'") : loan.dueDate,
        returnedDate: returnedDate ? format(returnedDate, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'") : undefined,
      };

      // If we are marking as returned, also update the book status
      if (updates.returnedDate && !loan.returnedDate) {
        const bookRef = ref(db, `books/${loan.bookId}`);
        await update(bookRef, { isAvailable: true, loanId: null, borrowedBy: null });
      }

      // If we are un-returning a book, update its status
      if (!updates.returnedDate && loan.returnedDate) {
        const bookRef = ref(db, `books/${loan.bookId}`);
        await update(bookRef, { isAvailable: false, loanId: loan.id, borrowedBy: loan.studentId });
      }
      
      await update(loanRef, updates);
      toast({ title: "Success", description: "Loan record updated successfully." });
      onFinished();
    } catch (error) {
      console.error("Update loan error:", error);
      toast({ title: "Error", description: "Failed to update loan record.", variant: "destructive" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Due Date</label>
         <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full justify-start text-left font-normal",
                !dueDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={dueDate}
              onSelect={setDueDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Returned Date</label>
        <div className='flex items-center gap-2'>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full justify-start text-left font-normal",
                !returnedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {returnedDate ? format(returnedDate, "PPP") : <span>Not returned</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={returnedDate}
              onSelect={setReturnedDate}
            />
          </PopoverContent>
        </Popover>
        {returnedDate && <Button variant="ghost" onClick={() => setReturnedDate(undefined)}>Clear</Button>}

        </div>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit">Save Changes</Button>
      </DialogFooter>
    </form>
  );
}


export default function LoanHistory() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'on-loan', 'returned'
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [deletingLoan, setDeletingLoan] = useState<Loan | null>(null);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loansRef = ref(db, 'loans');
    const listener = onValue(loansRef, (snapshot) => {
      const data = snapshot.val();
      const loansList: Loan[] = data ? Object.values(data) : [];
      setLoans(loansList.sort((a, b) => parseISO(b.borrowedDate).getTime() - parseISO(a.borrowedDate).getTime()));
      setLoading(false);
    });

    return () => off(loansRef, 'value', listener);
  }, []);

  const handleReturnBook = async (loan: Loan) => {
    const loanRef = ref(db, `loans/${loan.id}`);
    const bookRef = ref(db, `books/${loan.bookId}`);
    
    try {
      // Update loan with returnedDate
      await update(loanRef, {
        returnedDate: new Date().toISOString(),
      });

      // Update book status to available
      await update(bookRef, {
        isAvailable: true,
        loanId: null,
        borrowedBy: null,
      });

      toast({
        title: 'Book Returned',
        description: `"${loan.bookTitle}" has been marked as returned.`,
      });
    } catch (error) {
      console.error("Return book error:", error);
      toast({
        title: 'Error',
        description: 'Failed to return the book. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (loan: Loan) => {
    if (!loan) return;
    const loanRef = ref(db, `loans/${loan.id}`);
    try {
      await remove(loanRef);
      // If the deleted loan was active, make the book available again
      if (!loan.returnedDate) {
        const bookRef = ref(db, `books/${loan.bookId}`);
        await update(bookRef, { isAvailable: true, loanId: null, borrowedBy: null });
      }
      toast({ title: "Success", description: "Loan record deleted successfully." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete loan record.", variant: "destructive" });
    }
    setDeletingLoan(null);
    setDeleteDialogOpen(false);
  };

  const handleEdit = (loan: Loan) => {
    setEditingLoan(loan);
    setEditDialogOpen(true);
  };

  const filteredLoans = useMemo(() => {
    return loans.filter(loan => {
      const matchesSearch =
        loan.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loan.bookTitle.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        filterStatus === 'all' ||
        (filterStatus === 'on-loan' && !loan.returnedDate) ||
        (filterStatus === 'returned' && loan.returnedDate);

      return matchesSearch && matchesStatus;
    });
  }, [loans, searchTerm, filterStatus]);
  
  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by student or book..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Loans</SelectItem>
              <SelectItem value="on-loan">On Loan</SelectItem>
              <SelectItem value="returned">Returned</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredLoans.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Book Title</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLoans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell className="font-medium">{loan.bookTitle}</TableCell>
                  <TableCell>{loan.studentName}</TableCell>
                  <TableCell>{format(parseISO(loan.borrowedDate), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{format(parseISO(loan.dueDate), 'MMM d, yyyy')}</TableCell>
                  <TableCell>
                    {loan.returnedDate ? (
                      <Badge variant="secondary">Returned on {format(parseISO(loan.returnedDate), 'MMM d')}</Badge>
                    ) : (
                      <Badge variant="destructive">On Loan</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {!loan.returnedDate ? (
                      <Button
                        size="sm"
                        onClick={() => handleReturnBook(loan)}
                      >
                        <Undo className="mr-2 h-4 w-4" />
                        Return Book
                      </Button>
                    ) : null}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(loan)}>
                          <Edit className="mr-2 h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setDeletingLoan(loan); setDeleteDialogOpen(true); }} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <FileX className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No Loan Records Found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {loans.length === 0 ? "No books have been loaned out yet." : "Try adjusting your search or filter."}
            </p>
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Loan Record</DialogTitle>
            </DialogHeader>
            {editingLoan && <EditLoanForm loan={editingLoan} onFinished={() => setEditDialogOpen(false)} />}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Are you sure?</DialogTitle>
            </DialogHeader>
            <p>This action will permanently delete the loan record for "{deletingLoan?.bookTitle}". This cannot be undone.</p>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button variant="destructive" onClick={() => handleDelete(deletingLoan!)}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </CardContent>
    </Card>
  );
}
