'use client';

import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { CheckIcon, ComputerDesktopIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useThemeStore } from '@/lib/stores/themeStore';
import { useMessages } from '@/lib/i18n/useMessages';

const options = [
  { value: 'system', Icon: ComputerDesktopIcon },
  { value: 'light', Icon: SunIcon },
  { value: 'dark', Icon: MoonIcon },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();
  const messages = useMessages().theme;
  const current = options.find(option => option.value === theme) ?? options[0];
  const label = `${messages.currentTheme}: ${messages[current.value]}`;

  return (
    <Menu as="div" className="relative">
      <MenuButton
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-background text-neutral-600 transition-colors hover:bg-accent/10 hover:text-accent dark:border-white/15"
        aria-label={label}
        title={label}
      >
        <current.Icon className="h-4 w-4" aria-hidden="true" />
      </MenuButton>
      <MenuItems
        modal={false}
        className="absolute right-0 z-50 mt-2 w-40 rounded-xl border border-neutral-200 bg-background p-1.5 text-primary shadow-lg outline-none dark:border-white/15"
      >
        {options.map(({ value, Icon }) => (
          <MenuItem key={value}>
            <button
              type="button"
              onClick={() => setTheme(value)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm data-focus:bg-accent/10"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {messages[value]}
              {theme === value && <CheckIcon className="ml-auto h-4 w-4 text-accent" aria-hidden="true" />}
            </button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}
