'use client';

import { DatePicker } from '@uigovpe/components';
import { overlayTarget } from './overlay';

export type DateRange = { from?: Date; to?: Date };

type DateRangePickerProps = {
  id: string;
  label: string;
  value?: DateRange;
  onChange: (value: DateRange | undefined) => void;
  minDate?: Date;
  maxDate?: Date;
  supportText?: string;
};

/** Intervalo de datas sobre o DatePicker oficial do DS (já localizado em pt-BR). */
export function DateRangePicker({
  id,
  label,
  value,
  onChange,
  minDate,
  maxDate,
  supportText,
}: DateRangePickerProps) {
  // Em selectionMode="range" o PrimeReact usa [início, fim]; a tipagem do DS só declara Date.
  const selected = (value?.from ? [value.from, value.to ?? null] : null) as unknown as Date | null;

  return (
    <DatePicker
      className="form-control"
      inputId={id}
      label={label}
      selectionMode="range"
      value={selected}
      minDate={minDate}
      maxDate={maxDate}
      readOnlyInput
      showIcon
      appendTo={overlayTarget()}
      placeholder="dd/mm/aaaa – dd/mm/aaaa"
      supportText={supportText}
      onChange={(event) => {
        const range = event.value as Array<Date | null> | null;
        if (!range?.[0]) return onChange(undefined);
        onChange({ from: range[0], to: range[1] ?? undefined });
      }}
    />
  );
}
