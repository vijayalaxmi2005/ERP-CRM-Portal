import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PaginationProps {
  page: number;
  pages: number;
  onPage: (p: number) => void;
  total?: number;
}

export function Pagination({ page, pages, onPage, total }: PaginationProps) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-4">
      {total !== undefined && <p className="text-sm text-muted-foreground">{total} records</p>}
      <div className="flex items-center gap-1 ml-auto">
        <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-sm px-2">
          Page {page} of {pages}
        </span>
        <Button variant="outline" size="icon" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
