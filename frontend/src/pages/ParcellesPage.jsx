import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  const statuts = useStatuts();
  const territoire = useTerritoire({
    regionCode: region,
    communeCode: commune,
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

      <ParcelleFilters
        query={searchInput}
        onQueryChange={setSearchInput}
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
