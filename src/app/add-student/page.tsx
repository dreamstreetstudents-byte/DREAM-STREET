import StudentManagement from '@/components/students/student-management';

export default function AddStudentPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">Student Management</h1>
        <p className="text-muted-foreground mt-2">Add, view, and manage student records in the library system.</p>
      </header>
      <StudentManagement />
    </div>
  );
}
