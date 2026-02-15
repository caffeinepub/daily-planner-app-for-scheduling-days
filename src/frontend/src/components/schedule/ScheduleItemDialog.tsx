import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useCreateScheduleItem, useUpdateScheduleItem } from '../../hooks/useQueries';
import type { ScheduleItem } from '../../backend';

interface ScheduleItemFormData {
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
}

interface ScheduleItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: ScheduleItem;
  defaultDate?: Date;
  mode: 'create' | 'edit';
}

export default function ScheduleItemDialog({
  open,
  onOpenChange,
  item,
  defaultDate = new Date(),
  mode,
}: ScheduleItemDialogProps) {
  const { mutate: createItem, isPending: isCreating } = useCreateScheduleItem();
  const { mutate: updateItem, isPending: isUpdating } = useUpdateScheduleItem();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ScheduleItemFormData>({
    defaultValues: {
      title: '',
      description: '',
      date: format(defaultDate, 'yyyy-MM-dd'),
      startTime: '09:00',
      endTime: '10:00',
    },
  });

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && item) {
        const startDate = new Date(Number(item.startTime / BigInt(1_000_000)));
        const endDate = new Date(Number(item.endTime / BigInt(1_000_000)));
        reset({
          title: item.title,
          description: item.description,
          date: format(startDate, 'yyyy-MM-dd'),
          startTime: format(startDate, 'HH:mm'),
          endTime: format(endDate, 'HH:mm'),
        });
      } else {
        reset({
          title: '',
          description: '',
          date: format(defaultDate, 'yyyy-MM-dd'),
          startTime: '09:00',
          endTime: '10:00',
        });
      }
    }
  }, [open, mode, item, defaultDate, reset]);

  const onSubmit = (data: ScheduleItemFormData) => {
    const startDateTime = new Date(`${data.date}T${data.startTime}`);
    const endDateTime = new Date(`${data.date}T${data.endTime}`);

    if (endDateTime <= startDateTime) {
      return;
    }

    const startTime = BigInt(startDateTime.getTime()) * BigInt(1_000_000);
    const endTime = BigInt(endDateTime.getTime()) * BigInt(1_000_000);

    if (mode === 'create') {
      createItem(
        {
          title: data.title,
          description: data.description,
          startTime,
          endTime,
        },
        {
          onSuccess: () => {
            onOpenChange(false);
          },
        }
      );
    } else if (mode === 'edit' && item) {
      updateItem(
        {
          itemId: item.id,
          updatedItem: {
            id: item.id,
            title: data.title,
            description: data.description,
            startTime,
            endTime,
            createdAt: item.createdAt,
          },
        },
        {
          onSuccess: () => {
            onOpenChange(false);
          },
        }
      );
    }
  };

  const startTime = watch('startTime');
  const endTime = watch('endTime');
  const date = watch('date');

  const isTimeValid = () => {
    if (!date || !startTime || !endTime) return true;
    const start = new Date(`${date}T${startTime}`);
    const end = new Date(`${date}T${endTime}`);
    return end > start;
  };

  const isPending = isCreating || isUpdating;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Add New Event' : 'Edit Event'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Create a new event in your schedule. Fill in the details below.'
              : 'Update the event details below.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Event title"
              {...register('title', { required: 'Title is required' })}
              disabled={isPending}
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">
              Date <span className="text-destructive">*</span>
            </Label>
            <Input id="date" type="date" {...register('date', { required: 'Date is required' })} disabled={isPending} />
            {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">
                Start Time <span className="text-destructive">*</span>
              </Label>
              <Input
                id="startTime"
                type="time"
                {...register('startTime', { required: 'Start time is required' })}
                disabled={isPending}
              />
              {errors.startTime && <p className="text-sm text-destructive">{errors.startTime.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">
                End Time <span className="text-destructive">*</span>
              </Label>
              <Input
                id="endTime"
                type="time"
                {...register('endTime', { required: 'End time is required' })}
                disabled={isPending}
              />
              {errors.endTime && <p className="text-sm text-destructive">{errors.endTime.message}</p>}
            </div>
          </div>

          {!isTimeValid() && (
            <p className="text-sm text-destructive">End time must be after start time</p>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Add notes or details about this event"
              rows={3}
              {...register('description')}
              disabled={isPending}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !isTimeValid()}>
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {mode === 'create' ? 'Creating...' : 'Updating...'}
                </>
              ) : mode === 'create' ? (
                'Create Event'
              ) : (
                'Update Event'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
