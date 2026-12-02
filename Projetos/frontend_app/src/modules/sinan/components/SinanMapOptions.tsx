'use client';

import { NumberField } from '@/components/fields/NumberField';
import { RadioGroup } from '@/components/fields/RadioGroup';
import { SelectField } from '@/components/fields/SelectField';
import type { MapStyle } from '@/components/map/MapStyleFields';
import { MapStyleFields } from '@/components/map/MapStyleFields';
import { getClassificationSchemes } from '@/lib/constants/map-options';
import type { BrazilLevel, IncidenceMapParams } from '@/types/maps';
import { BR_LEVELS, INCIDENCE_METRICS } from '../constants';

export type SinanMapSettings = {
  mapType: IncidenceMapParams['map_type'];
  denominator: number;
  brLevel: BrazilLevel;
  style: MapStyle;
};

type SinanMapOptionsProps = {
  isBrazil: boolean;
  value: SinanMapSettings;
  onChange: (value: SinanMapSettings) => void;
};

export function SinanMapOptions({ isBrazil, value, onChange }: SinanMapOptionsProps) {
  function update<K extends keyof SinanMapSettings>(key: K, next: SinanMapSettings[K]) {
    onChange({ ...value, [key]: next });
  }

  const brLevel = isBrazil ? value.brLevel : 'state';
  const schemes = getClassificationSchemes(brLevel);

  function changeBrLevel(level: BrazilLevel) {
    // MaxP não termina em tempo útil com todos os municípios do país.
    const style =
      level === 'municipality' && value.style.classification_scheme === 'MaxP'
        ? { ...value.style, classification_scheme: 'NaturalBreaks' }
        : value.style;
    onChange({ ...value, brLevel: level, style });
  }

  return (
    <div className="stack">
      <div className="form-grid">
        <SelectField
          id="sinan-map-type"
          label="Indicador"
          value={value.mapType}
          onChange={(next) => update('mapType', next as SinanMapSettings['mapType'])}
          options={[...INCIDENCE_METRICS]}
        />
        {value.mapType === 'incidence' && (
          <NumberField
            id="sinan-denominator"
            label="Base populacional"
            value={value.denominator}
            onChange={(next) => update('denominator', next)}
            min={1}
            step={1000}
            supportText="Casos a cada N habitantes (ex.: 100.000)."
          />
        )}
      </div>
      {isBrazil && (
        <RadioGroup
          name="sinan-br-level"
          legend="Detalhamento do mapa nacional"
          options={BR_LEVELS}
          value={value.brLevel}
          onChange={changeBrLevel}
        />
      )}
      <MapStyleFields
        idPrefix="sinan-map"
        value={value.style}
        onChange={(style) => update('style', style)}
        schemes={schemes}
      />
    </div>
  );
}
