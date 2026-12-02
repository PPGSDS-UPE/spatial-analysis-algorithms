'use client';

import { Accordion, Button, Icon, Typography } from '@uigovpe/components';
import { MultiSelect } from '@/components/fields/MultiSelect';
import { useMunicipalities } from '@/hooks/usePrevalence';
import type { CaseFiltersState } from '@/lib/cases/filters';
import { EMPTY_CASE_FILTERS } from '@/lib/cases/filters';
import {
  AGE_GROUP_OPTIONS,
  EDUCATION_OPTIONS,
  RACE_OPTIONS,
  SEX_OPTIONS,
} from '@/lib/constants/case-filters';

type CaseFilterFieldsProps = {
  idPrefix: string;
  uf: string;
  value: CaseFiltersState;
  onChange: (value: CaseFiltersState) => void;
  activeFilters: number;
};

function withCount(title: string, count: number) {
  return count > 0 ? `${title} (${count})` : title;
}

/** Filtros de casos do SINAN e do e-SUS: município de residência e perfil do paciente. */
export function CaseFilterFields({
  idPrefix,
  uf,
  value,
  onChange,
  activeFilters,
}: CaseFilterFieldsProps) {
  const municipalities = useMunicipalities(uf);

  function update<K extends keyof CaseFiltersState>(key: K, next: CaseFiltersState[K]) {
    onChange({ ...value, [key]: next });
  }

  const patientCount = [value.races, value.sexes, value.ageGroups, value.education].filter(
    (list) => list.length > 0
  ).length;

  const placeContent = (
    <MultiSelect
      id={`${idPrefix}-municipalities`}
      label="Município de residência"
      options={(municipalities.data ?? []).map((item) => ({ value: item.code, label: item.name }))}
      value={value.municipalities}
      onChange={(next) => update('municipalities', next)}
      placeholder={municipalities.isPending ? 'Carregando municípios...' : 'Todos do estado'}
      supportText={
        municipalities.error
          ? 'Não foi possível carregar os municípios deste estado.'
          : 'Vazio = todos. Com municípios marcados, tabela e mapa mostram só eles e a taxa usa a população deles.'
      }
      searchable
    />
  );

  const patientContent = (
    <div className="stack">
      <MultiSelect
        id={`${idPrefix}-races`}
        label="Cor/raça"
        options={RACE_OPTIONS}
        value={value.races}
        onChange={(next) => update('races', next)}
      />
      <MultiSelect
        id={`${idPrefix}-sexes`}
        label="Sexo"
        options={SEX_OPTIONS}
        value={value.sexes}
        onChange={(next) => update('sexes', next)}
      />
      <MultiSelect
        id={`${idPrefix}-age-groups`}
        label="Faixa etária"
        options={AGE_GROUP_OPTIONS}
        value={value.ageGroups}
        onChange={(next) => update('ageGroups', next)}
        supportText="Marcando várias, tabela e mapa usam a união das faixas e o gráfico compara cada uma."
      />
      <MultiSelect
        id={`${idPrefix}-education`}
        label="Escolaridade"
        options={EDUCATION_OPTIONS}
        value={value.education}
        onChange={(next) => update('education', next)}
        supportText="Registros sem escolaridade informada são excluídos ao filtrar."
      />
      <Typography variant="p" size="sm" className="supporting-text">
        Com filtros de paciente, a taxa usa a população total do município como denominador.
      </Typography>
    </div>
  );

  return (
    <div className="stack">
      <div className="row row--between">
        <Typography variant="p" fontWeight="medium">
          Filtros de casos
          {activeFilters > 0 && ` (${activeFilters} ${activeFilters === 1 ? 'ativo' : 'ativos'})`}
        </Typography>
        {activeFilters > 0 && (
          <Button
            type="button"
            label="Limpar"
            icon={<Icon icon="filter_alt_off" />}
            text
            onClick={() => onChange(EMPTY_CASE_FILTERS)}
          />
        )}
      </div>
      <div className="compact-accordion">
        <Accordion
          multiple
          preserveContent
          items={[
            {
              key: 'place',
              header: withCount('Município', value.municipalities.length ? 1 : 0),
              content: placeContent,
            },
            {
              key: 'patient',
              header: withCount('Paciente', patientCount),
              content: patientContent,
            },
          ]}
        />
      </div>
    </div>
  );
}
