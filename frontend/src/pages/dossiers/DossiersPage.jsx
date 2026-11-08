import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/authContext';
import AccessRestreint from '../../components/shared/AccessRestreint';
import { useDossierCounts } from '../../components/dossiers/dossierCountsContext';
import DossierPage from '../DossierPage';
import DossierTabs from './DossierTabs';
import MesDemandesPanel from './MesDemandesPanel';
import DemandesRecuesPanel from './DemandesRecuesPanel';
import VentesAdminPanel from './VentesAdminPanel';
import DemandesAdminPanel from './DemandesAdminPanel';
import VentesAConfirmerPanel from './VentesAConfirmerPanel';

const TABS = {
  USER: [
    { key: 'mes-demandes', label: 'Mes demandes', countKey: 'envoyees' },
    { key: 'recues', label: 'Demandes reçues', countKey: 'recues' },
  ],
  ADMIN: [
    { key: 'ventes', label: 'Dossiers de vente', countKey: 'ventes' },
    { key: 'demandes', label: 'Demandes', countKey: 'demandes' },
    {
      key: 'a-confirmer',
      label: 'Ventes à confirmer',
      countKey: 'ventesAConfirmerAujourdhui',
      hideZeroCount: true,
    },
  ],
};

const DEFAULT_TAB = {
  USER: 'mes-demandes',
  ADMIN: 'ventes',
};

const SUBTITLES = {
  USER: 'Retrouvez vos demandes envoyées et les demandes reçues pour vos parcelles.',
  ADMIN:
    'Examinez les dossiers de vente à valider et suivez les demandes de visite ou d’achat.',
};

const PANELS = {
  USER: {
    'mes-demandes': MesDemandesPanel,
    recues: DemandesRecuesPanel,
  },
  ADMIN: {
    ventes: VentesAdminPanel,
    demandes: DemandesAdminPanel,
    'a-confirmer': VentesAConfirmerPanel,
  },
};

export default function DossiersPage() {
  const { compte } = useAuth();
  const counts = useDossierCounts();
  const [searchParams, setSearchParams] = useSearchParams();
  const role = compte?.code_role;

  if (role === 'GEOM') {
    return <DossierPage />;
  }

  if (!TABS[role]) {
    return (
      <AccessRestreint message="Cette page est réservée aux comptes utilisateurs, administrateurs et géomètres." />
    );
  }

  const tabs = TABS[role];
  const requestedTab = searchParams.get('onglet');
  const activeTab = tabs.some((tab) => tab.key === requestedTab)
    ? requestedTab
    : DEFAULT_TAB[role];
  const Panel = PANELS[role][activeTab];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <header>
        <h1 className="text-2xl font-semibold text-primary-strong sm:text-3xl">
          Dossiers
        </h1>
        <p className="mt-1 text-sm text-gray-600">{SUBTITLES[role]}</p>
      </header>

      <DossierTabs
        tabs={tabs}
        active={activeTab}
        counts={counts}
        idPrefix={role.toLowerCase()}
        onChange={(key) =>
          setSearchParams({ onglet: key }, { replace: true })
        }
      />

      <div
        role="tabpanel"
        id={`${role.toLowerCase()}-panel-${activeTab}`}
        aria-labelledby={`${role.toLowerCase()}-tab-${activeTab}`}
        className="mt-5"
      >
        <Panel />
      </div>
    </div>
  );
}
