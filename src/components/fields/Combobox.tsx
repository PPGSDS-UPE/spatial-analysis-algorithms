'use client';

import { Dropdown } from '@uigovpe/components';
import { overlayTarget } from './overlay';

export type ComboboxOption = {
  value: string;
  label: string;
  /** Texto auxiliar (ex.: código), exibido antes do rótulo e incluído na busca. */
  hint?: string;
};

type ComboboxProps = {
  id: string;
  label: string;
  options: ComboboxOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  filterPlaceholder?: string;
  supportText?: string;
  disabled?: boolean;
  loading?: boolean;
};

/** Listas maiores que isso usam rolagem virtual (ex.: ~9 mil tabelas do SIDRA). */
const VIRTUAL_SCROLL_THRESHOLD = 200;

function optionTemplate(option: ComboboxOption) {
  return option.hint ? `${option.hint} · ${option.label}` : option.label;
}

/** Seleção única com busca, sobre o Dropdown oficial do DS. */
export function Combobox({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = 'Selecione',
  filterPlaceholder = 'Buscar...',
  supportText,
  disabled,
  loading,
}: ComboboxProps) {
  return (
    <Dropdown
      className="form-control"
      inputId={id}
      label={label}
      ariaLabel={label}
      pt={{ select: { 'aria-label': label } }}
      value={value ?? null}
      options={options}
      optionLabel="label"
      optionValue="value"
      filter
      filterBy="label,hint"
      filterPlaceholder={filterPlaceholder}
      emptyFilterMessage="Nenhum resultado encontrado."
      emptyMessage="Nenhuma opção disponível."
      placeholder={loading ? 'Carregando...' : placeholder}
      itemTemplate={optionTemplate}
      valueTemplate={(option: ComboboxOption | null) =>
        option ? optionTemplate(option) : loading ? 'Carregando...' : placeholder
      }
      virtualScrollerOptions={
        options.length > VIRTUAL_SCROLL_THRESHOLD ? { itemSize: 40 } : undefined
      }
      scrollHeight="18rem"
      appendTo={overlayTarget()}
      disabled={disabled || loading}
      supportText={supportText}
      onChange={(event) => onChange(event.value as string)}
    />
  );
}
