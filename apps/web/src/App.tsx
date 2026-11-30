import { useTranslation } from 'react-i18next';

export function App() {
  const { t } = useTranslation();
  return (
    <main>
      <h1>{t('shell.title')}</h1>
      <p>{t('shell.tagline')}</p>
    </main>
  );
}
