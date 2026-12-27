import React from 'react';
import { Segmented } from '../befui/segmented';
import { cn } from '../../lib/utils';
import { LucideIcon } from 'lucide-react';

interface SegmentOption<T> {
	label: string | React.ReactNode;
	icon?: LucideIcon;
	value: T;
}

interface SegmentToggleProps<T extends string | number> {
	options: SegmentOption<T>[];
	value: T;
	onChange: (value: T) => void;
	className?: string;
	layoutId?: string;
}

/** The app's toggle props on befui's segmented control. */
export function SegmentToggle<T extends string | number>({ options, value, onChange, className }: SegmentToggleProps<T>) {
	return (
		<Segmented
			className={className}
			value={String(value)}
			onValueChange={(v) => onChange(options.find((o) => String(o.value) === v)!.value)}
			options={options.map((o) => ({ value: String(o.value), label: <>{o.icon && <o.icon className="size-3.5" />}{o.label}</> }))}
		/>
	);
}
