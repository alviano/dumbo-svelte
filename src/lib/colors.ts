/** the daisyUI theme colors */
export type Color =
	'neutral' | 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning' | 'error';

// Full class names, never built as `btn-${color}`: Tailwind only generates the classes it finds
// written out in the source files it scans.

export const BUTTON_COLORS: Record<Color, string> = {
	neutral: 'btn-neutral',
	primary: 'btn-primary',
	secondary: 'btn-secondary',
	accent: 'btn-accent',
	info: 'btn-info',
	success: 'btn-success',
	warning: 'btn-warning',
	error: 'btn-error'
};

export const BADGE_COLORS: Record<Color, string> = {
	neutral: 'badge-neutral',
	primary: 'badge-primary',
	secondary: 'badge-secondary',
	accent: 'badge-accent',
	info: 'badge-info',
	success: 'badge-success',
	warning: 'badge-warning',
	error: 'badge-error'
};

export const PROGRESS_COLORS: Record<Color, string> = {
	neutral: 'progress-neutral',
	primary: 'progress-primary',
	secondary: 'progress-secondary',
	accent: 'progress-accent',
	info: 'progress-info',
	success: 'progress-success',
	warning: 'progress-warning',
	error: 'progress-error'
};

export const BUTTON_SIZES = {
	xs: 'btn-xs',
	sm: 'btn-sm',
	md: 'btn-md',
	lg: 'btn-lg',
	xl: 'btn-xl'
};
export type Size = keyof typeof BUTTON_SIZES;
