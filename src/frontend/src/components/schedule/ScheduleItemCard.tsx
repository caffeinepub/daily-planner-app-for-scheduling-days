import { useState } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Edit, Trash2 } from 'lucide-react';
import type { ScheduleItem } from '../../backend';
import ScheduleItemDialog from './ScheduleItemDialog';
import DeleteScheduleItemConfirmDialog from './DeleteScheduleItemConfirmDialog';

interface ScheduleItemCardProps {
  item: ScheduleItem;
}

export default function ScheduleItemCard({ item }: ScheduleItemCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const startDate = new Date(Number(item.startTime / BigInt(1_000_000)));
  const endDate = new Date(Number(item.endTime / BigInt(1_000_000)));

  const startTimeStr = format(startDate, 'h:mm a');
  const endTimeStr = format(endDate, 'h:mm a');

  const durationMs = Number((item.endTime - item.startTime) / BigInt(1_000_000));
  const durationMinutes = Math.round(durationMs / 1000 / 60);
  const durationStr =
    durationMinutes >= 60
      ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`
      : `${durationMinutes}m`;

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg truncate">{item.title}</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <Clock className="w-3.5 h-3.5" />
                {startTimeStr} - {endTimeStr}
                <Badge variant="outline" className="ml-2">
                  {durationStr}
                </Badge>
              </CardDescription>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={() => setIsEditDialogOpen(true)}>
                <Edit className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setIsDeleteDialogOpen(true)}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </div>
        </CardHeader>
        {item.description && (
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{item.description}</p>
          </CardContent>
        )}
      </Card>

      <ScheduleItemDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        item={item}
        mode="edit"
      />

      <DeleteScheduleItemConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        itemId={item.id}
        itemTitle={item.title}
      />
    </>
  );
}
