'use client';

import React from 'react';
import { Select } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/format';

export interface SelectOption {
  value: string;
  label: string;
}

interface AppSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function AppSelect({
  value,
  onValueChange,
  options,
  placeholder = 'Select...',
  className,
  ariaLabel,
}: AppSelectProps) {
  const items = React.useMemo(
    () =>
      options.reduce<Record<string, string>>((acc, opt) => {
        acc[opt.value] = opt.label;
        return acc;
      }, {}),
    [options]
  );

  return (
    <Select.Root
      value={value}
      onValueChange={(nextVal) => {
        if (nextVal !== null) onValueChange(nextVal);
      }}
      items={items}
    >
      <Select.Trigger
        aria-label={ariaLabel}
        className={cn(
          'btn-press w-full flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5 text-[14px] font-medium text-[var(--color-primary)] outline-none cursor-pointer',
          'hover:border-[var(--border-strong)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30 focus-visible:border-[var(--accent)]',
          className
        )}
      >
        <Select.Value placeholder={placeholder} className="truncate text-left" />
        <Select.Icon className="text-[var(--color-muted)] shrink-0">
          <ChevronDown className="w-4 h-4" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-[120]">
          <Select.Popup className="ui-popover min-w-[var(--anchor-width)] max-h-[260px] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-[var(--shadow-popover)] outline-none">
            <Select.List className="space-y-0.5">
              {options.map((opt) => (
                <Select.Item
                  key={opt.value}
                  value={opt.value}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13.5px] font-medium text-[var(--color-primary)] cursor-pointer outline-none select-none',
                    'data-[highlighted]:bg-[var(--color-surface)] data-[selected]:font-semibold data-[selected]:text-[var(--accent)]'
                  )}
                >
                  <Select.ItemText className="truncate">{opt.label}</Select.ItemText>
                  <Select.ItemIndicator className="shrink-0 text-[var(--accent)]">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
