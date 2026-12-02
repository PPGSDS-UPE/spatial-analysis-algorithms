type PalettePreviewProps = {
  /** Nome da paleta do Matplotlib (ex.: "Blues"); o gradiente fica em globals.css. */
  palette: string;
  inline?: boolean;
};

/** Faixa de gradiente que antecipa as cores da paleta escolhida para o mapa. */
export function PalettePreview({ palette, inline = false }: PalettePreviewProps) {
  return (
    <span
      aria-hidden="true"
      className={`palette-preview palette-${palette}${inline ? ' palette-preview--inline' : ''}`}
    />
  );
}
