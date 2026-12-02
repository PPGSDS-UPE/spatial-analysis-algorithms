'use client';

import { MultiSelect as DsMultiSelect } from '@uigovpe/components';
import { overlayTarget } from './overlay';

export type MultiSelectOption<T extends string | number> = {
  value: T;
  label: string;
};

type MultiSelectProps<T extends string | number> = {
  id: string;
  label: string;
  options: MultiSelectOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  placeholder?: string;
  supportText?: string;
  searchable?: boolean;
};

/** Seleção múltipla em chips, sobre o MultiSelect oficial do DS. */
export function MultiSelect<T extends string | number>({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = 'Todos',
  supportText,
  searchable = false,
}: MultiSelectProps<T>) {
  return (
    <DsMultiSelect
      className="form-control"
      inputId={id}
      label={label}
      aria-label={label}
      value={value}
      options={options}
      optionLabel="label"
      optionValue="value"
      display="chip"
      filter={searchable}
      filterPlaceholder="Buscar..."
      emptyFilterMessage="Nenhum resultado encontrado."
      placeholder={placeholder}
      // Sem rótulo, o "selecionar todos" do topo da lista aparece como um quadrado vazio.
      selectAllLabel="Selecionar todos"
      maxSelectedLabels={4}
      selectedItemsLabel="{0} selecionados"
      showClear={value.length > 0}
      scrollHeight="16rem"
      appendTo={overlayTarget()}
      supportText={supportText}
      onChange={(event) => onChange((event.value as T[]) ?? [])}
    />
  );
}
