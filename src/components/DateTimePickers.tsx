import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  ChevronDown,
} from 'lucide-react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function toDateValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDisplayDate(value: string): string {
  const parsed = parseDateValue(value);
  if (!parsed) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getTodayStart(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isPastDate(value: string): boolean {
  const parsed = parseDateValue(value);
  if (!parsed) return true;
  return parsed.getTime() < getTodayStart().getTime();
}

interface DatePickerFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  describedBy?: string;
  popoverPlacement?: 'down' | 'up';
}

export function DatePickerField({
  id,
  value,
  onChange,
  hasError = false,
  describedBy,
  popoverPlacement = 'down',
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const today = useMemo(() => getTodayStart(), []);
  const selectedDate = parseDateValue(value);

  const [viewYear, setViewYear] = useState<number>(
    selectedDate?.getFullYear() ?? today.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState<number>(
    selectedDate?.getMonth() ?? today.getMonth()
  );

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDayOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(viewYear, viewMonth, d));

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-12 w-full items-center justify-between gap-3 rounded-xl border bg-[#051B14]/82 px-4 text-left text-[16px] sm:text-[14.5px] transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/45 ${
          hasError
            ? 'border-[#E6A270]/80'
            : open
              ? 'border-[#E6C97D]/75'
              : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52'
        }`}
      >
        <span className={value ? 'text-[#F7F8F5]' : 'text-[#B5C6BF]/55'}>
          {value ? formatDisplayDate(value) : 'Select preferred date'}
        </span>
        <CalendarIcon
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[#C9A45C]"
          strokeWidth={1.7}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose preferred date"
          className={`absolute left-1/2 z-30 w-[min(300px,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-[#C9A45C]/40 bg-[#062018] p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:left-0 sm:w-[300px] sm:translate-x-0 sm:p-4 ${
            popoverPlacement === 'up' ? 'bottom-full mb-2' : 'mt-2'
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={!canGoPrevMonth}
              aria-label="Previous month"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A45C]/25 transition-colors ${
                canGoPrevMonth
                  ? 'text-[#E6C97D] hover:border-[#E6C97D]/60 hover:bg-[#0D3327] cursor-pointer'
                  : 'text-[#C9A45C]/25 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-display text-[14px] font-semibold text-[#F7F8F5]">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A45C]/25 text-[#E6C97D] cursor-pointer transition-colors hover:border-[#E6C97D]/60 hover:bg-[#0D3327]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C9A45C]/75"
              >
                {day}
              </span>
            ))}
            {cells.map((cellDate, idx) => {
              if (!cellDate) return <span key={`empty-${idx}`} />;
              const cellValue = toDateValue(cellDate);
              const disabled = cellDate.getTime() < today.getTime();
              const isSelected = cellValue === value;
              const isToday = cellDate.getTime() === today.getTime();

              return (
                <button
                  key={cellValue}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(cellValue);
                    setOpen(false);
                  }}
                  aria-label={cellDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                  aria-pressed={isSelected}
                  className={`flex h-10 w-full items-center justify-center rounded-lg text-[13px] tabular-nums transition-colors ${
                    disabled
                      ? 'text-[#6A8279]/45 cursor-not-allowed'
                      : isSelected
                        ? 'bg-gradient-to-br from-[#DFBE74] to-[#C9A45C] font-semibold text-[#062018] cursor-pointer'
                        : isToday
                          ? 'border border-[#C9A45C]/55 text-[#F3DC8A] hover:bg-[#0E362A] cursor-pointer'
                          : 'text-[#E7EFEA] hover:bg-[#0E362A] cursor-pointer'
                  }`}
                >
                  {cellDate.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// AM/PM local time options from 8:00 AM through 7:00 PM in 30-minute intervals
const TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let hour = 8; hour <= 19; hour++) {
    for (const minute of [0, 30]) {
      if (hour === 19 && minute === 30) continue;
      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour > 12 ? hour - 12 : hour;
      const displayMin = String(minute).padStart(2, '0');
      slots.push(`${displayHour}:${displayMin} ${period}`);
    }
  }
  return slots;
})();

interface TimePickerFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  describedBy?: string;
}

export function TimePickerField({
  id,
  value,
  onChange,
  hasError = false,
  describedBy,
}: TimePickerFieldProps) {
  return (
    <div className="relative">
      <Clock
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A45C]"
        strokeWidth={1.7}
      />
      <select
        id={id}
        value={value}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        className={`h-12 w-full appearance-none rounded-xl border bg-[#051B14]/82 pl-10 pr-10 text-[16px] sm:text-[14.5px] transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C9A45C]/45 ${
          value ? 'text-[#F7F8F5]' : 'text-[#B5C6BF]/55'
        } ${
          hasError
            ? 'border-[#E6A270]/80'
            : 'border-[#C9A45C]/28 hover:border-[#C9A45C]/52 focus:border-[#E6C97D]/75'
        }`}
      >
        <option value="" className="bg-[#062018] text-[#B5C6BF]">
          Select preferred time
        </option>
        {TIME_SLOTS.map((slot) => (
          <option
            key={slot}
            value={slot}
            className="bg-[#062018] text-[#F7F8F5]"
          >
            {slot}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9A45C]"
        strokeWidth={1.7}
      />
    </div>
  );
}
