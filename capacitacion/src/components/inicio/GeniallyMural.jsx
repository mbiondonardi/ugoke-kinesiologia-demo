import React from 'react';
import GeniallyViewer from '../common/GeniallyViewer';

export default function GeniallyMural({
  url = "https://view.genially.com/6adbd3c0fdcfdf7d29426c88",
  title = "Mural de la capacitación",
  subtitle = "Recorré los temas principales en un mural interactivo."
}) {
  return (
    <GeniallyViewer
      url={url}
      title={title}
      subtitle={subtitle}
    />
  );
}
