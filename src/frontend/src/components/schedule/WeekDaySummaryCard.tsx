import { format, isToday } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import type { ScheduleItem } from '../../backend';
import { cn } from '@/lib/utils';

interface WeekDaySummaryCardProps {
  date: Date;
  items: ScheduleItem[];
  isSelected: boolean;
  onClick: () => void;
}

export default function WeekDaySummaryCard({ date, items, isSelected, onClick }: WeekDaySummaryCardProps) {
  const earliestItem = items.length > 0 ? items[0] : null;
  const earliestTime = earliestItem
    ? format(new Date(Number(earliestItem.startTime / BigInt(1_000_000))), 'h:mm a')
    : null;

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md hover:scale-[1.02]',
        isSelected && 'ring-2 ring-primary shadow-md',
        isToday(date) && 'border-primary/50'
      )}
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{format(date, 'EEEE')}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              {format(date, 'MMM d')}
              {isToday(date) && (
                <Badge variant="default" className="text-xs">
                  Today
                </Badge>
              )}
            </CardDescription>
          </div>
          {items.length > 0 && (
            <Badge variant="secondary" className="text-sm">
              {items.length}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No events</p>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span>Starts at {earliestTime}</span>
            </div>
            {items.length > 1 && (
              <p className="text-xs text-muted-foreground">+{items.length - 1} more event{items.length > 2 ? 's' : ''}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
