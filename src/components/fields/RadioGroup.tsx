'use client';

import { RadioButton } from '@uigovpe/components';

type RadioGroupProps<T extends string> = {
  name: string;
  legend: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
};

/** Grupo de opções exclusivas com o RadioButton oficial do DS. */
export function RadioGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: RadioGroupProps<T>) {
  return (
    <fieldset className="field-group">
      <legend className="field-group__legend">{legend}</legend>
      <div className="option-row">
        {options.map((option) => (
          <RadioButton
            key={option.value}
            inputId={`${name}-${option.value}`}
            name={name}
            label={option.label}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
        ))}
      </div>
    </fieldset>
  );
}
