import { useState } from 'react';
import { format, startOfDay, endOfDay } from 'date-fns';
import { useGetScheduleItemsByDateRange } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarIcon, Plus, AlertCircle } from 'lucide-react';
import ScheduleItemCard from '../components/schedule/ScheduleItemCard';
import ScheduleItemDialog from '../components/schedule/ScheduleItemDialog';
import { cn } from '@/lib/utils';
import { useDateContext } from '../App';

export default function DayView() {
  const { selectedDate, setSelectedDate } = useDateContext();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const startTime = BigInt(startOfDay(selectedDate).getTime()) * BigInt(1_000_000);
  const endTime = BigInt(endOfDay(selectedDate).getTime()) * BigInt(1_000_000);

  const { data: items = [], isLoading, error } = useGetScheduleItemsByDateRange(startTime, endTime);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{format(selectedDate, 'EEEE, MMMM d, yyyy')}</h2>
          <p className="text-muted-foreground mt-1">
            {items.length === 0 ? 'No events scheduled' : `${items.length} event${items.length === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn('gap-2', 'justify-start text-left font-normal')}>
                <CalendarIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Change Date</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar mode="single" selected={selectedDate} onSelect={(date) => date && setSelectedDate(date)} />
            </PopoverContent>
          </Popover>

          <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Event
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load schedule items. Please try again.</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <CalendarIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <CardTitle className="mb-2">No events scheduled</CardTitle>
            <CardDescription className="mb-6 max-w-sm">
              Start planning your day by adding your first event. Click the "Add Event" button above to get started.
            </CardDescription>
            <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Your First Event
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <ScheduleItemCard key={item.id.toString()} item={item} />
          ))}
        </div>
      )}

      <ScheduleItemDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        defaultDate={selectedDate}
        mode="create"
      />
    </div>
  );
}
