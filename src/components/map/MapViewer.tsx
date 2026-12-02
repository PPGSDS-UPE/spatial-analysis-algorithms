'use client';

import { Button, Icon, Typography } from '@uigovpe/components';
import { useCallback, useState } from 'react';
import { downloadBlob, slugify } from '@/components/data-table/format';
import { AppDialog } from '@/components/dialog/AppDialog';

type MapViewerProps = {
  image: Blob;
  caption: string;
};

/** Ref que aponta o <img> para uma object URL do blob e a libera quando o elemento sai. */
function useBlobImageRef(blob: Blob) {
  return useCallback(
    (node: HTMLImageElement | null) => {
      if (!node) return;
      const objectUrl = URL.createObjectURL(blob);
      node.src = objectUrl;
      return () => URL.revokeObjectURL(objectUrl);
    },
    [blob]
  );
}

export function MapViewer({ image, caption }: MapViewerProps) {
  const imageRef = useBlobImageRef(image);
  const [expanded, setExpanded] = useState(false);

  return (
    <figure className="map-figure">
      <div className="row row--between">
        <figcaption>
          <Typography variant="p" fontWeight="medium">
            {caption}
          </Typography>
        </figcaption>
        <div className="row">
          <Button
            type="button"
            label="Ampliar"
            icon={<Icon icon="zoom_in" />}
            outlined
            onClick={() => setExpanded(true)}
          />
          <Button
            type="button"
            label="Baixar PNG"
            icon={<Icon icon="download" />}
            outlined
            onClick={() => downloadBlob(image, `${slugify(caption)}.png`)}
          />
        </div>
      </div>
      <button
        type="button"
        className="map-figure__image-button"
        onClick={() => setExpanded(true)}
        aria-label="Ampliar mapa"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- imagem gerada em tempo real (blob) */}
        <img ref={imageRef} alt={caption} className="map-figure__image" />
      </button>

      <AppDialog
        header={caption}
        visible={expanded}
        onHide={() => setExpanded(false)}
        modal
        className="map-dialog"
        maskClassName="map-dialog-mask"
        contentClassName="map-dialog__content"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- imagem gerada em tempo real (blob) */}
        <img ref={imageRef} alt={caption} className="map-figure__image map-figure__image--full" />
      </AppDialog>
    </figure>
  );
}
