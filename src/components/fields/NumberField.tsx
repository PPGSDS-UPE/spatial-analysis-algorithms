'use client';

import { InputNumber } from '@uigovpe/components';

type NumberFieldProps = {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  supportText?: string;
};

export function NumberField({
  id,
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  supportText,
}: NumberFieldProps) {
  return (
    <InputNumber
      className="form-control"
      inputId={id}
      label={label}
      value={Number.isFinite(value) ? value : null}
      min={min}
      max={max}
      step={step}
      locale="pt-BR"
      supportText={supportText}
      onValueChange={(event) => onChange(event.value ?? Number.NaN)}
    />
  );
}
