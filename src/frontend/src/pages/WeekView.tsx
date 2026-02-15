import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';
import { useGetScheduleItemsByDateRange } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';
import WeekDaySummaryCard from '../components/schedule/WeekDaySummaryCard';
import { useNavigate } from '@tanstack/react-router';
import { useDateContext } from '../App';

export default function WeekView() {
  const { selectedDate, setSelectedDate } = useDateContext();
  const navigate = useNavigate();

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 0 });
  const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const startTime = BigInt(weekStart.getTime()) * BigInt(1_000_000);
  const endTime = BigInt(weekEnd.getTime()) * BigInt(1_000_000);

  const { data: items = [], isLoading, error } = useGetScheduleItemsByDateRange(startTime, endTime);

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    navigate({ to: '/' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Week of {format(weekStart, 'MMMM d')} - {format(weekEnd, 'd, yyyy')}
        </h2>
        <p className="text-muted-foreground mt-1">
          {items.length === 0 ? 'No events this week' : `${items.length} event${items.length === 1 ? '' : 's'} this week`}
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load schedule items. Please try again.</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {daysInWeek.map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-16 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {daysInWeek.map((day) => {
            const dayItems = items.filter((item) => {
              const itemDate = new Date(Number(item.startTime / BigInt(1_000_000)));
              return isSameDay(itemDate, day);
            });

            return (
              <WeekDaySummaryCard
                key={day.toISOString()}
                date={day}
                items={dayItems}
                isSelected={isSameDay(day, selectedDate)}
                onClick={() => handleDayClick(day)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
