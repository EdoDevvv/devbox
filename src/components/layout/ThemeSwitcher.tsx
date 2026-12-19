import { MonitorIcon, MoonIcon, SunIcon } from '@/components/icons';
import { SegmentedControl } from '@/components/ui';
import type { ThemePreference } from '@/hooks/useTheme';

const OPTIONS = [
  { value: 'light', label: <SunIcon />, ariaLabel: 'Light theme' },
  { value: 'system', label: <MonitorIcon />, ariaLabel: 'System theme' },
  { value: 'dark', label: <MoonIcon />, ariaLabel: 'Dark theme' },
] as const;

interface ThemeSwitcherProps {
  value: ThemePreference;
  onChange: (value: ThemePreference) => void;
}

export function ThemeSwitcher({ value, onChange }: ThemeSwitcherProps) {
  return (
    <SegmentedControl label="Theme" size="sm" value={value} options={OPTIONS} onChange={onChange} />
  );
}
