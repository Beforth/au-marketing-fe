/**
 * befui versions of the app's form controls, with the SAME props as components/ui/{Input,Select,DatePicker,CurrencyInput}.
 * A page only has to change its import line; handlers, values and validation stay exactly as they were.
 * Where befui cannot do what the old control does (typing a new value, date+time, whole-number-only money, the
 * country-code search), the old control is used instead, so nothing the form could do before is lost.
 */
import * as React from 'react';
import { cn } from '../../lib/utils';
import { Field } from './label';
import { Input as BefInput } from './input';
import { Select as BefSelect, SelectTrigger, SelectValue, SelectContent, SelectItem } from './select';
import { Combobox } from './combobox';
import { DatePicker as BefDatePicker } from './date-picker';
import { CurrencyInput as BefCurrencyInput } from './currency-input';
import { XIcon } from './icons';
import { Select as LegacySelect } from '../ui/Select';
import { AsyncSelect as LegacyAsyncSelect } from '../ui/AsyncSelect';
import { DatePicker as LegacyDatePicker, DatePickerProps } from '../ui/DatePicker';
import { CurrencyInput as LegacyCurrencyInput } from '../ui/CurrencyInput';
import type { Input as LegacyInputType } from '../ui/Input';

export type { SelectOption } from '../ui/Select';

// Look given to the old controls that are kept as fallbacks, so they sit in line with the befui fields.
const OLD_TRIGGER =
  'h-9 rounded-[8px] border-bf-input px-3 text-sm font-normal text-bf-foreground bg-bf-background shadow-[0_1px_1px_rgb(0_0_0/0.02)] ' +
  'hover:border-bf-muted-foreground/40 hover:bg-bf-background focus:ring-3 focus:ring-bf-ring/15 focus:border-bf-ring ' +
  '[&>span.text-slate-400]:text-bf-muted-foreground';
const OLD_LABEL =
  '[&_label]:ml-0 [&_label]:text-[13px] [&_label]:font-medium [&_label]:leading-none [&_label]:text-bf-foreground [&_label>span]:ml-0.5 [&_label>span]:text-bf-destructive [&>div:first-child]:ml-0';

// ---------------------------------------------------------------- Input
type LegacyInputProps = React.ComponentProps<typeof LegacyInputType>;
const INPUT_SIZE: Record<string, string> = { sm: 'h-8 text-xs', md: '', lg: 'h-11' };

const ClearButton = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} aria-label="Clear" className="grid size-6 place-items-center rounded-bf-sm text-bf-muted-foreground hover:bg-bf-secondary hover:text-bf-foreground">
    <XIcon className="size-3.5" />
  </button>
);

export const Input = React.forwardRef<HTMLInputElement, LegacyInputProps>(
  ({ label, icon, rightElement, onClear, error, hint, variant: _variant, inputSize = 'md', className, containerClassName, value, required, id, ...props }, ref) => {
    const autoId = React.useId();
    const inputId = id ?? autoId;
    const slot = rightElement ?? (onClear && value ? <ClearButton onClick={onClear} /> : undefined);
    const control = (
      <BefInput
        ref={ref}
        id={inputId}
        value={value}
        required={required}
        aria-invalid={error ? true : undefined}
        leftIcon={icon}
        rightSlot={slot}
        className={cn(INPUT_SIZE[inputSize], className)}
        {...props}
      />
    );
    if (!label && !hint && !error) return <div className={cn('w-full', containerClassName)}>{control}</div>;
    return (
      <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId} className={cn('w-full', containerClassName)}>
        {control}
      </Field>
    );
  },
);
Input.displayName = 'Input';

// ---------------------------------------------------------------- Select
type LegacySelectProps = React.ComponentProps<typeof LegacySelect>;
const EMPTY = '__empty__'; // befui/Radix cannot use '' as an item value

export const Select: React.FC<LegacySelectProps & { icon?: React.ReactNode; 'aria-label'?: string }> = ({ icon, 'aria-label': ariaLabel, ...props }) => {
  const {
    options, value, onChange, placeholder = 'Select an option...', disabled, required, className, searchable = true, clearable = true,
    getSearchText, exactValueMatchWhenQueryMatches, getOptionKey, label, hint, error, containerClassName, triggerClassName,
    isCombobox, creatable, dropdownWidth,
  } = props;
  const autoId = React.useId();

  // Things befui's select does not do: keep the existing control so no behaviour is lost.
  const needsLegacy =
    creatable || isCombobox || getSearchText || exactValueMatchWhenQueryMatches || getOptionKey ||
    (dropdownWidth && dropdownWidth !== 'trigger') || (searchable && options.some((o) => o.disabled));
  if (needsLegacy) return <LegacySelect {...props} containerClassName={cn(OLD_LABEL, containerClassName || className)} triggerClassName={cn(OLD_TRIGGER, triggerClassName)} />;

  const key = (v: string | number | undefined) => (v === undefined || v === null || v === '' ? EMPTY : String(v));
  const current = value === undefined || value === null || value === '' ? undefined : String(value);
  const hasValue = current !== undefined;
  const fromKey = (k: string) => (k === EMPTY ? '' : options.find((o) => String(o.value) === k)?.value);
  const invalid = error ? true : undefined;

  const control0 = searchable ? (
    <Combobox
      id={autoId}
      invalid={invalid}
      disabled={disabled}
      className={cn(icon && 'ps-9', triggerClassName)}
      placeholder={placeholder}
      options={options.map((o) => ({ value: key(o.value), label: o.label }))}
      value={hasValue ? current : options.some((o) => key(o.value) === EMPTY) ? EMPTY : undefined}
      onValueChange={(k) => {
        if (k === undefined) { if (clearable) onChange(undefined); return; }
        onChange(fromKey(k));
      }}
    />
  ) : (
    <div className="relative">
      <BefSelect
        value={hasValue ? current : options.some((o) => key(o.value) === EMPTY) ? EMPTY : ''}
        onValueChange={(k) => onChange(fromKey(k))}
        disabled={disabled}
      >
        <SelectTrigger id={autoId} aria-label={ariaLabel} aria-invalid={invalid} className={cn(icon && 'ps-9', clearable && hasValue && '[&>span]:pr-6', triggerClassName)}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={key(o.value)} value={key(o.value)} disabled={o.disabled}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </BefSelect>
      {clearable && hasValue && !disabled && (
        <span className="absolute right-8 top-1/2 -translate-y-1/2"><ClearButton onClick={() => onChange(undefined)} /></span>
      )}
    </div>
  );

  const control = icon ? (
    <div className="relative">
      {control0}
      <span className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-bf-muted-foreground [&_svg]:size-4">{icon}</span>
    </div>
  ) : control0;
  if (!label && !hint && !error) return <div className={cn('w-full', containerClassName || className)}>{control}</div>;
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={autoId} className={cn('w-full', containerClassName || className)}>
      {control}
    </Field>
  );
};

// ---------------------------------------------------------------- DatePicker
const toDate = (s?: string): Date | undefined => {
  if (!s) return undefined;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined;
};
/** Local date as YYYY-MM-DD */
export const toKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const DatePicker: React.FC<DatePickerProps> = (props) => {
  const { value, onChange, placeholder, className, label, required, disabled, minDate, maxDate, showTime, showNow, selectedDates, onSelectedDatesChange } = props;
  const autoId = React.useId();
  // Date + time and multi-date mode are not in befui's picker: keep the existing one for those.
  if (showTime || showNow || selectedDates || onSelectedDatesChange) return <LegacyDatePicker {...props} className={cn(OLD_LABEL, className)} />;
  const min = toDate(minDate);
  const max = toDate(maxDate);
  const control = (
    <BefDatePicker
      id={autoId}
      clearable
      disabled={disabled}
      placeholder={placeholder}
      value={toDate(value)}
      onChange={(d) => onChange(d ? toKey(d) : undefined)}
      disabledDays={min || max ? (d) => (!!min && d < min) || (!!max && d > max) : undefined}
    />
  );
  if (!label) return <div className={cn('w-full', className)}>{control}</div>;
  return <Field label={label} required={required} htmlFor={autoId} className={cn('w-full', className)}>{control}</Field>;
};

// ---------------------------------------------------------------- CurrencyInput
type LegacyCurrencyProps = React.ComponentProps<typeof LegacyCurrencyInput>;

export const CurrencyInput: React.FC<LegacyCurrencyProps> = (props) => {
  const { value, onChange, allowDecimal = false, label, hint, error, required, containerClassName, placeholder, id, disabled } = props;
  const autoId = React.useId();
  // Whole-number-only money is not in befui's field: keep the existing one for that.
  if (!allowDecimal) return <LegacyCurrencyInput {...props} />;
  const control = (
    <BefCurrencyInput
      id={id ?? autoId}
      disabled={disabled}
      placeholder={placeholder}
      aria-invalid={error ? true : undefined}
      value={value === '' || value === undefined || value === null ? null : Number(value)}
      onValueChange={(n) => onChange(n === null ? '' : String(n))}
    />
  );
  if (!label && !hint && !error) return <div className={cn('w-full', containerClassName)}>{control}</div>;
  return <Field label={label} hint={hint} error={error} required={required} htmlFor={id ?? autoId} className={cn('w-full', containerClassName)}>{control}</Field>;
};

// ---------------------------------------------------------------- AsyncSelect
// Searches the server as you type (befui has no equivalent), so the existing control is kept and only dressed
// like the befui fields: same box, border, colours and label. Other pages keep the original look.
type LegacyAsyncProps = React.ComponentProps<typeof LegacyAsyncSelect>;
const ASYNC_TRIGGER = OLD_TRIGGER;
const ASYNC_LABEL = OLD_LABEL;

export const AsyncSelect: React.FC<LegacyAsyncProps> = ({ triggerClassName, containerClassName, className, ...props }) => (
  <LegacyAsyncSelect
    minChars={1}
    {...props}
    containerClassName={cn(ASYNC_LABEL, containerClassName || className)}
    triggerClassName={cn(ASYNC_TRIGGER, triggerClassName)}
  />
);

// ---------------------------------------------------------------- Section title
export const SectionTitle: React.FC<{ n: number; description?: React.ReactNode; children: React.ReactNode }> = ({ n, description, children }) => (
  <div className="mb-8 flex items-center gap-3.5">
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bf-primary text-lg font-bold text-white shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-bf-primary)_14%,transparent)]">{n}</span>
    <span className="h-8 w-px shrink-0 bg-slate-200" aria-hidden />
    <div className="min-w-0">
      <h3 className="text-xl font-bold leading-7 tracking-tight text-bf-foreground">{children}</h3>
      {description && <p className="text-[15px] leading-6 text-slate-600">{description}</p>}
    </div>
  </div>
);
