import React from 'react';
import { useTranslation } from 'react-i18next';

const Home = () => {
  const { t } = useTranslation();
  return (
    <div className="py-10">
      <h1 className="text-4xl font-bold text-kongo-blue mb-4">
        {t('nav.home')}
      </h1>
      <p className="text-gray-600 italic">Bienvenue sur KongoMarket, votre boutique bilingue.</p>
    </div>
  );
};

export default Home;