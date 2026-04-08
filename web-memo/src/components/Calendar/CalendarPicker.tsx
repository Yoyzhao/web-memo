import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface CalendarPickerProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function CalendarPicker({ value, onChange, onClear }: CalendarPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(() => {
    if (value) {
      return new Date(value);
    }
    return new Date();
  });

  const selectedDate = value ? new Date(value) : null;

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days: (number | null)[] = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const handleDayClick = (day: number | null) => {
    if (day === null) return;

    const newDate = new Date(currentDate);
    newDate.setDate(day);

    if (selectedDate) {
      newDate.setHours(selectedDate.getHours());
      newDate.setMinutes(selectedDate.getMinutes());
    } else {
      const now = new Date();
      newDate.setHours(now.getHours(), now.getMinutes(), 0, 0);
    }

    onChange(formatDate(newDate));
  };

  const handleTimeChange = (hours: number, minutes: number) => {
    const newDate = selectedDate ? new Date(selectedDate) : new Date(currentDate);
    newDate.setHours(hours);
    newDate.setMinutes(minutes);
    onChange(formatDate(newDate));
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const isSelectedDay = (day: number | null) => {
    if (!selectedDate || day === null) return false;
    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === currentDate.getMonth() &&
      selectedDate.getFullYear() === currentDate.getFullYear()
    );
  };

  const isToday = (day: number | null) => {
    if (day === null) return false;
    const today = new Date();
    return (
      today.getDate() === day &&
      today.getMonth() === currentDate.getMonth() &&
      today.getFullYear() === currentDate.getFullYear()
    );
  };

  const formatDisplayValue = () => {
    if (!selectedDate) return '设置提醒';
    return selectedDate.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
  const days = getDaysInMonth(currentDate);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm border transition-colors"
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--border-color)',
          color: value ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}
      >
        <span>{formatDisplayValue()}</span>
        {value && (
          <X
            size={14}
            className="cursor-pointer hover:opacity-70"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
          />
        )}
      </button>

      {isOpen && (
        <div
          className="absolute top-full left-0 mt-2 p-4 rounded-lg shadow-lg z-50 w-72"
          style={{
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <ChevronLeft size={20} style={{ color: 'var(--text-primary)' }} />
            </button>
            <span style={{ color: 'var(--text-primary)' }}>
              {currentDate.getFullYear()}年 {monthNames[currentDate.getMonth()]}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <ChevronRight size={20} style={{ color: 'var(--text-primary)' }} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day) => (
              <div
                key={day}
                className="w-8 h-8 flex items-center justify-center text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 mb-4">
            {days.map((day, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleDayClick(day)}
                disabled={day === null}
                className={`w-8 h-8 rounded text-sm flex items-center justify-center transition-colors ${
                  day === null ? 'invisible' : ''
                } ${
                  isSelectedDay(day)
                    ? 'bg-blue-500 text-white'
                    : isToday(day)
                    ? 'border border-blue-500'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                style={{
                  color: isSelectedDay(day) ? 'white' : 'var(--text-primary)',
                }}
              >
                {day}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span style={{ color: 'var(--text-secondary)' }}>时间:</span>
            <select
              value={selectedDate ? selectedDate.getHours() : new Date().getHours()}
              onChange={(e) => handleTimeChange(parseInt(e.target.value), selectedDate?.getMinutes() || new Date().getMinutes())}
              className="px-2 py-1 rounded text-sm border outline-none"
              style={{
                backgroundColor: 'var(--sidebar-bg)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>
                  {String(i).padStart(2, '0')}
                </option>
              ))}
            </select>
            <span>:</span>
            <select
              value={selectedDate ? selectedDate.getMinutes() : new Date().getMinutes()}
              onChange={(e) => handleTimeChange(selectedDate?.getHours() || new Date().getHours(), parseInt(e.target.value))}
              className="px-2 py-1 rounded text-sm border outline-none"
              style={{
                backgroundColor: 'var(--sidebar-bg)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
              }}
            >
              {Array.from({ length: 60 }, (_, i) => (
                <option key={i} value={i}>
                  {String(i).padStart(2, '0')}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}