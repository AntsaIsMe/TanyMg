import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useParcelleList } from '../hooks/useParcelleList';
import { useStatuts } from '../hooks/useStatuts';
import { useTerritoire } from '../hooks/useTerritoire';
import ParcelleFilters from '../components/parcelle/ParcelleFilters';
import ParcelleListCards from '../components/parcelle/ParcelleListCards';
import ParcelleListTable from '../components/parcelle/ParcelleListTable';
import ParcellePagination from '../components/parcelle/ParcellePagination';
import {
  ParcelleListEmpty,
  ParcelleListError,
  ParcelleListSkeleton,
} from '../components/parcelle/ParcelleListStates';

const PAGE_SIZE = 10;
const FILTER_KEYS = [
  'q',
  'region',
  'commune',
  'fokontany',
  'statut',
  'statut_juridique',
];

const readPage = (value) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

const readFilter = (searchParams, key) =>
  searchParams.get(key)?.trim() ?? '';

export default function ParcellesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sectionRef = useRef(null);
  const page = readPage(searchParams.get('page'));
  const q = readFilter(searchParams, 'q');
  const region = readFilter(searchParams, 'region');
  const commune = readFilter(searchParams, 'commune');
  const fokontany = readFilter(searchParams, 'fokontany');
  const statut = readFilter(searchParams, 'statut');
  const statutJuridique = readFilter(searchParams, 'statut_juridique');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(q);
  const [syncedQuery, setSyncedQuery] = useState(q);

  if (q !== syncedQuery) {
    setSyncedQuery(q);
    setSearchInput(q);
  }

  const updateParams = useCallback(
    (patch) => {
      const params = new URLSearchParams(searchParams);

      for (const [key, value] of Object.entries(patch)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }

      params.delete('page');
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    if (searchInput === q) return undefined;

    const timer = setTimeout(() => updateParams({ q: searchInput }), 300);
    return () => clearTimeout(timer);
  }, [searchInput, q, updateParams]);

  const filters = useMemo(
    () => ({
      q,
      region,
      commune,
      fokontany,
      statut,
      statut_juridique: statutJuridique,
    }),
    [q, region, commune, fokontany, statut, statutJuridique]
  );

  const { parcelles, meta, loading, error, reload } = useParcelleList({
    page,
    limit: PAGE_SIZE,
    filters,
  });
  const statuts = useStatuts({ enabled: filtersOpen });
  const territoire = useTerritoire({
    regionCode: region,
    communeCode: commune,
    enabled: filtersOpen,
  });

  const handleFilterChange = (key, value) => {
    const patch = { [key]: value };

    if (key === 'region') {
      patch.commune = '';
      patch.fokontany = '';
    }

    if (key === 'commune') {
      patch.fokontany = '';
    }

    updateParams(patch);
  };

  const resetFilters = () => {
    const params = new URLSearchParams(searchParams);

    for (const key of FILTER_KEYS) {
      params.delete(key);
    }

    params.delete('page');
    setSearchParams(params);
    setSearchInput('');
  };

  const goToPage = (nextPage) => {
    const params = new URLSearchParams(searchParams);

    if (nextPage <= 1) {
      params.delete('page');
    } else {
      params.set('page', String(nextPage));
    }

    setSearchParams(params);
    sectionRef.current?.scrollIntoView({ block: 'start' });
  };

  const hasActiveFilters = FILTER_KEYS.some((key) =>
    Boolean(readFilter(searchParams, key))
  );
  const activeFilterCount = FILTER_KEYS.filter(
    (key) => key !== 'q' && readFilter(searchParams, key)
  ).length;
  const outOfRange =
    !loading &&
    !error &&
    Boolean(meta) &&
    meta.total > 0 &&
    parcelles.length === 0;

  return (
    <section
      ref={sectionRef}
      className="w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-primary-strong sm:text-3xl">
          Terrains
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Toutes les parcelles enregistrées sur Tany MG.
        </p>
      </header>

      <div className="mb-5">
        <label
          htmlFor="parcelle-search"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Rechercher une parcelle
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-2">
          <input
            id="parcelle-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Référence ou référence du titre"
            autoComplete="off"
            spellCheck={false}
            className="min-h-11 min-w-0 flex-1 rounded-lg px-2 text-sm text-gray-900 placeholder:text-gray-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
          />
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="parcelle-filters"
            aria-label={`${
              filtersOpen ? 'Masquer' : 'Afficher'
            } les filtres${
              activeFilterCount > 0
                ? ` (${activeFilterCount} actif${activeFilterCount > 1 ? 's' : ''})`
                : ''
            }`}
            className={`relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong ${
              filtersOpen
                ? 'border-primary bg-secondary text-primary-strong'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            {activeFilterCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-2 -right-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-white"
              >
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {filtersOpen && (
        <ParcelleFilters
          region={region}
          commune={commune}
          fokontany={fokontany}
          statut={statut}
          statutJuridique={statutJuridique}
          onFilterChange={handleFilterChange}
          onReset={resetFilters}
          hasActiveFilters={hasActiveFilters}
          territoire={territoire}
          statuts={statuts}
        />
      )}

      {loading && <ParcelleListSkeleton />}

      {!loading && error && (
        <ParcelleListError message={error} onRetry={reload} />
      )}

      {!loading && !error && parcelles.length === 0 && (
        <ParcelleListEmpty
          outOfRange={outOfRange}
          hasActiveFilters={hasActiveFilters}
          onReset={resetFilters}
          onResetPage={() => goToPage(1)}
        />
      )}

      {!loading && !error && parcelles.length > 0 && (
        <>
          <ParcelleListTable parcelles={parcelles} />
          <ParcelleListCards parcelles={parcelles} />
          <ParcellePagination
            page={page}
            totalPages={meta?.totalPages ?? 0}
            total={meta?.total ?? parcelles.length}
            onPageChange={goToPage}
          />
        </>
      )}
    </section>
  );
}
