import React from 'react';
import AudioGuideBanner from '../layout/AudioGuideBanner';
import HeroBanner from './HeroBanner';
import MetadataCards from './MetadataCards';
import AccesoDirectoGuide from '../common/AccesoDirectoGuide';
import GeniallyMural from './GeniallyMural';
import ModulesOverview from './ModulesOverview';

export default function TabInicio({ setActiveTab, speech }) {
  return (
    <section className="space-y-6 md:space-y-8 animate-fadeIn">
      <HeroBanner setActiveTab={setActiveTab} />

      <MetadataCards />

      <AudioGuideBanner
        tabId="inicio"
        tabTitle="¿Preferís escuchar?"
        tabSubtitle="En 30 segundos te contamos de qué se trata y por dónde empezar."
        speech={speech}
      />

      <AccesoDirectoGuide />

      <ModulesOverview onSelectModule={(modId) => setActiveTab(modId)} />

      <GeniallyMural />
    </section>
  );
}
