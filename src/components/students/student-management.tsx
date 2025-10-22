'use client';

import { useState, useEffect, useMemo } from 'react';
import { ref, onValue, off, remove, update, push, set } from 'firebase/database';
import { db } from '@/lib/firebase';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Search, MoreHorizontal, Edit, Trash2, UserX, BookOpen, BookCheck, PlusCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import AddStudentForm from './add-student-form';
import { Skeleton } from '../ui/skeleton';
import type { Student, Loan } from '@/lib/types';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


interface StudentRowProps {
  student: Student;
  loan: Loan | undefined;
  onDelete: (id: string) => void;
  onEdit: (student: Student) => void;
}


function StudentRow({ student, loan, onDelete, onEdit }: StudentRowProps) {
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);

  return (
    <>
      <TableRow>
        <TableCell className="font-medium">{student.name}</TableCell>
        <TableCell>{student.membershipNumber}</TableCell>
        <TableCell>{student.batch}</TableCell>
        <TableCell>
          {loan ? (
            <Badge variant="destructive">
              <BookOpen className="mr-2 h-3 w-3" />
              On Loan: {loan.bookTitle}
            </Badge>
          ) : (
            <Badge variant="default" className="bg-green-600 hover:bg-green-700">
               <BookCheck className="mr-2 h-3 w-3" />
              Returned
            </Badge>
          )}
        </TableCell>
        <TableCell className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(student)}>
                <Edit className="mr-2 h-4 w-4" />
                <span>Edit</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDeleteDialogOpen(true)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
          </DialogHeader>
          <p>This action will permanently delete the student "{student.name}". This cannot be undone.</p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={() => { onDelete(student.id); setDeleteDialogOpen(false); }}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}


function EditStudentForm({ student, onFinished }: { student: Student; onFinished: () => void; }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({ ...student });
  const [batches, setBatches] = useState<string[]>([]);
  const [newBatch, setNewBatch] = useState('');
  const [isAddBatchOpen, setAddBatchOpen] = useState(false);

  useEffect(() => {
    const batchesRef = ref(db, 'batches');
    const listener = onValue(batchesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setBatches(Object.values(data));
      }
    });
    return () => off(batchesRef, 'value', listener);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBatchChange = (value: string) => {
    setFormData(prev => ({ ...prev, batch: value }));
  };

  const handleAddBatch = async () => {
    if (newBatch.trim() === '') return;
    if (batches.includes(newBatch.trim())) {
      toast({
        title: 'Batch Exists',
        description: 'This batch already exists in the list.',
        variant: 'destructive',
      });
      return;
    }
    const batchesRef = ref(db, 'batches');
    const newBatchRef = push(batchesRef);
    await set(newBatchRef, newBatch.trim());
    setNewBatch('');
    setAddBatchOpen(false);
    toast({
      title: 'Batch Added',
      description: `"${newBatch.trim()}" has been added.`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const studentRef = ref(db, `students/${student.id}`);
    try {
      await update(studentRef, {
        name: formData.name,
        membershipNumber: formData.membershipNumber,
        batch: formData.batch,
      });
      toast({ title: "Success", description: "Student updated successfully." });
      onFinished();
    } catch (error) {
      toast({ title: "Error", description: "Failed to update student.", variant: "destructive" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
        <Input id="name" name="name" value={formData.name} onChange={handleChange} />
      </div>
      <div>
        <label htmlFor="membershipNumber" className="block text-sm font-medium text-gray-700">Membership Number</label>
        <Input id="membershipNumber" name="membershipNumber" value={formData.membershipNumber} onChange={handleChange} />
      </div>
       <div>
        <label htmlFor="batch" className="block text-sm font-medium text-gray-700">Batch</label>
        <div className="flex gap-2">
            <Select onValueChange={handleBatchChange} value={formData.batch}>
                <SelectTrigger>
                    <SelectValue placeholder="Select a batch" />
                </SelectTrigger>
                <SelectContent>
                {batches.map((batch) => (
                    <SelectItem key={batch} value={batch}>
                    {batch}
                    </SelectItem>
                ))}
                </SelectContent>
            </Select>
            <Dialog open={isAddBatchOpen} onOpenChange={setAddBatchOpen}>
                <DialogTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0" aria-label="Add new batch">
                    <PlusCircle />
                </Button>
                </DialogTrigger>
                <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add a New Batch</DialogTitle>
                </DialogHeader>
                <div className="flex items-center space-x-2">
                    <Input
                    placeholder="e.g., 2025-2029"
                    value={newBatch}
                    onChange={(e) => setNewBatch(e.target.value)}
                    />
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                    <Button onClick={handleAddBatch}>Add Batch</Button>
                </DialogFooter>
                </DialogContent>
            </Dialog>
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

export default function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [batches, setBatches] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const studentsRef = ref(db, 'students');
    const loansRef = ref(db, 'loans');

    const studentsListener = onValue(studentsRef, (snapshot) => {
      const data = snapshot.val();
      const studentList: Student[] = data ? Object.values(data) : [];
      setStudents(studentList);
      
      const uniqueBatches = [...new Set(studentList.map(s => s.batch))];
      setBatches(uniqueBatches);
    });

    const loansListener = onValue(loansRef, (snapshot) => {
      const data = snapshot.val();
      const loansList: Loan[] = data ? Object.values(data) : [];
      setLoans(loansList);
      setLoading(false);
    });

    return () => {
      off(studentsRef, 'value', studentsListener);
      off(loansRef, 'value', loansListener);
    };
  }, []);

  const handleDelete = async (id: string) => {
    const studentRef = ref(db, `students/${id}`);
    try {
      await remove(studentRef);
      toast({ title: "Success", description: "Student deleted successfully." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete student.", variant: "destructive" });
    }
  };
  
  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setEditDialogOpen(true);
  };

  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            student.membershipNumber.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBatch = selectedBatch === 'all' || student.batch === selectedBatch;
      return matchesSearch && matchesBatch;
    });
  }, [students, searchTerm, selectedBatch]);

  const studentLoanMap = useMemo(() => {
    const map = new Map<string, Loan>();
    loans.forEach(loan => {
      if (!loan.returnedDate) {
        map.set(loan.studentId, loan);
      }
    });
    return map;
  }, [loans]);


  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Add New Student</CardTitle>
            <CardDescription>Fill out the form to add a student.</CardDescription>
          </CardHeader>
          <CardContent>
            <AddStudentForm />
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Student List</CardTitle>
            <CardDescription>Browse and manage all students.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="relative w-full md:flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search by name or member ID..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full md:w-auto h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <option value="all">All Batches</option>
                {batches.map(batch => <option key={batch} value={batch}>{batch}</option>)}
              </select>
            </div>
            
            {loading ? (
                 <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            ) : filteredStudents.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Membership #</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Loan Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map(student => (
                    <StudentRow 
                      key={student.id} 
                      student={student} 
                      loan={studentLoanMap.get(student.id)}
                      onDelete={handleDelete} 
                      onEdit={handleEdit} 
                    />
                  ))}
                </TableBody>
              </Table>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <UserX className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-medium">No Students Found</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {students.length === 0 ? "There are no students in the system yet." : "Try adjusting your search or filter."}
                    </p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>

       {/* Edit Student Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
          </DialogHeader>
          {editingStudent && <EditStudentForm student={editingStudent} onFinished={() => setEditDialogOpen(false)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
