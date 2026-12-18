'use client';

import React from 'react';
import { Tooltip } from '@base-ui/react/tooltip';
import { cn } from '@/lib/format';

export function AppTooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <Tooltip.Provider delay={350} closeDelay={0} timeout={400}>
      {children}
    </Tooltip.Provider>
  );
}

interface AppTooltipProps {
  content: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  children: React.ReactElement;
  className?: string;
}

export function AppTooltip({ content, side = 'top', children, className }: AppTooltipProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner side={side} sideOffset={8} className="z-[130]">
          <Tooltip.Popup
            className={cn(
              'ui-tooltip rounded-lg bg-[var(--color-primary)] text-[var(--background)] px-2.5 py-1.5 text-[12px] font-medium shadow-[var(--shadow-popover)] pointer-events-none select-none',
              className
            )}
          >
            {content}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
