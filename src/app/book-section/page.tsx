import BookCatalog from "@/components/books/book-catalog";

export default function BookSectionPage() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">Book Section</h1>
        <p className="text-muted-foreground mt-2">Browse, search, and borrow from our extensive collection.</p>
      </header>
      <BookCatalog />
    </div>
  );
}
