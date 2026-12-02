'use client';

import { Dropdown } from '@uigovpe/components';
import { overlayTarget } from './overlay';

export type SelectOption = {
  value: string;
  label: string;
};

type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  supportText?: string;
};

/** Seleção simples (sem busca), sobre o Dropdown oficial do DS. */
export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  supportText,
}: SelectFieldProps) {
  return (
    <Dropdown
      className="form-control"
      inputId={id}
      label={label}
      ariaLabel={label}
      pt={{ select: { 'aria-label': label } }}
      value={value}
      options={options}
      optionLabel="label"
      optionValue="value"
      placeholder={placeholder}
      scrollHeight="16rem"
      appendTo={overlayTarget()}
      supportText={supportText}
      onChange={(event) => onChange(event.value as string)}
    />
  );
}
