'use client';

import { BRAZIL, UFS } from '@/lib/constants/geo';
import { Combobox } from './Combobox';

type UfComboboxProps = {
  id: string;
  label?: string;
  value?: string;
  onChange: (value: string) => void;
  /** Inclui a opção "BR" (Brasil inteiro). */
  allowBrazil?: boolean;
};

export function UfCombobox({
  id,
  label = 'Estado',
  value,
  onChange,
  allowBrazil,
}: UfComboboxProps) {
  const options = [...(allowBrazil ? [BRAZIL] : []), ...UFS].map((uf) => ({
    value: uf.code,
    label: uf.name,
    hint: uf.code,
  }));

  return (
    <Combobox
      id={id}
      label={label}
      options={options}
      value={value}
      onChange={onChange}
      placeholder="Selecione o estado"
      filterPlaceholder="Buscar estado ou sigla..."
    />
  );
}
