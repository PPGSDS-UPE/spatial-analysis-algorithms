'use client';

import { Dropdown, InputText } from '@uigovpe/components';
import { overlayTarget } from '@/components/fields/overlay';
import { SelectField } from '@/components/fields/SelectField';
import type { ColorPalette, Option } from '@/lib/constants/map-options';
import {
  CLASSIFICATION_SCHEMES,
  COLOR_PALETTES,
  LEGEND_POSITIONS,
  PROJECTIONS,
} from '@/lib/constants/map-options';
import type { LegendPosition } from '@/types/maps';
import { PalettePreview } from './PalettePreview';

export type MapStyle = {
  cmap_name: string;
  classification_scheme: string;
  epsg_code: number;
  legend_position: LegendPosition;
  legend_label: string;
};

type MapStyleFieldsProps = {
  idPrefix: string;
  value: MapStyle;
  onChange: (value: MapStyle) => void;
  schemes?: Option[];
};

const toSelectOptions = <T extends string | number>(options: Option<T>[]) =>
  options.map((option) => ({ value: String(option.value), label: option.label }));

function paletteTemplate(option: ColorPalette | null) {
  if (!option) return 'Selecione';
  return (
    <span className="palette-option">
      <PalettePreview palette={option.value} inline />
      {option.label}
    </span>
  );
}

export function MapStyleFields({
  idPrefix,
  value,
  onChange,
  schemes = CLASSIFICATION_SCHEMES,
}: MapStyleFieldsProps) {
  function update<K extends keyof MapStyle>(key: K, next: MapStyle[K]) {
    onChange({ ...value, [key]: next });
  }

  const schemeHint = schemes.find(
    (scheme) => scheme.value === value.classification_scheme
  )?.description;

  return (
    <div className="form-grid">
      <div className="stack">
        <Dropdown
          className="form-control"
          inputId={`${idPrefix}-palette`}
          label="Paleta de cores"
          ariaLabel="Paleta de cores"
          pt={{ select: { 'aria-label': 'Paleta de cores' } }}
          value={value.cmap_name}
          options={COLOR_PALETTES}
          optionLabel="label"
          optionValue="value"
          itemTemplate={paletteTemplate}
          valueTemplate={paletteTemplate}
          scrollHeight="16rem"
          appendTo={overlayTarget()}
          onChange={(event) => update('cmap_name', event.value as string)}
        />
        <PalettePreview palette={value.cmap_name} />
      </div>

      <SelectField
        id={`${idPrefix}-scheme`}
        label="Agrupamento das cores"
        value={value.classification_scheme}
        onChange={(next) => update('classification_scheme', next)}
        options={toSelectOptions(schemes)}
        supportText={schemeHint}
      />

      <SelectField
        id={`${idPrefix}-epsg`}
        label="Projeção"
        value={String(value.epsg_code)}
        onChange={(next) => update('epsg_code', Number(next))}
        options={toSelectOptions(PROJECTIONS)}
      />

      <SelectField
        id={`${idPrefix}-legend-position`}
        label="Posição da legenda"
        value={value.legend_position}
        onChange={(next) => update('legend_position', next as LegendPosition)}
        options={toSelectOptions(LEGEND_POSITIONS)}
      />

      <div className="form-field--full">
        <InputText
          className="form-control"
          inputId={`${idPrefix}-legend-label`}
          label="Título da legenda (opcional)"
          value={value.legend_label}
          maxLength={60}
          placeholder="Automático"
          onChange={(event) => update('legend_label', event.target.value)}
        />
      </div>
    </div>
  );
}
