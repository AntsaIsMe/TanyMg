import { useCallback, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import FilterCombobox from '../parcelle/FilterCombobox';

const CHECKBOX_CLASS =
  'rounded border-gray-200 text-primary-strong focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-strong';

const ROW_CLASS =
  'flex items-center gap-3 rounded-lg border border-transparent bg-white px-3 py-2 hover:bg-gray-50 focus-within:bg-gray-50 focus-within:border-primary/20 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-strong';

/**
 * Barre de recherche et filtres des dossiers administrateur.
 *
 * Sans recherche, le panneau appelant reste responsable d'afficher uniquement
 * les dossiers a traiter. La recherche leve cette restriction et retourne tous
 * les resultats, statuts confondus. Les filtres statuts et zone restent
 * appliques pendant la recherche.
 */
export default function DossierFiltres({
  statuts,
  selectedStatuts,
  onStatutToggle,
  region,
  commune,
  territoire,
  onZoneChange,
  searchInput,
  onSearchChange,
  onReset,
  hasActiveFilters,
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searchRef = useRef(null);
  const clearRef = useRef(null);

  const activeFilterCount = useMemo(
    () =>
      selectedStatuts.length +
      (region ? 1 : 0) +
      (commune ? 1 : 0) +
      (searchInput ? 1 : 0),
    [selectedStatuts.length, region, commune, searchInput]
  );

  const handleSearchChange = useCallback(
    (event) => {
      onSearchChange(event.target.value);
    },
    [onSearchChange]
  );

  const clearSearch = () => {
    onSearchChange('');
    clearRef.current?.focus();
  };

  return (
    <div>
      <div className="mb-5">
        <label
          htmlFor="dossier-search"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Rechercher un dossier
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white p-2">
          <input
            ref={searchRef}
            id="dossier-search"
            type="search"
            value={searchInput}
            onChange={handleSearchChange}
            placeholder="Numero, parcelle ou vendeur"
            autoComplete="off"
            spellCheck={false}
            aria-label="Rechercher un dossier par numero, parcelle ou vendeur"
            className="min-h-11 min-w-0 flex-1 rounded-lg px-2 text-sm text-gray-900 placeholder:text-gray-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
          />
          {searchInput && (
            <button
              ref={clearRef}
              type="button"
              onClick={clearSearch}
              aria-label="Effacer la recherche"
              className="min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-transparent text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="dossier-filters"
            aria-label={`${filtersOpen ? 'Masquer' : 'Afficher'} les filtres${activeFilterCount > 0 ? ` (${activeFilterCount} actif${activeFilterCount > 1 ? 's' : ''})` : ''}`}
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
        <p className="mt-2 text-xs text-gray-500">
          Sans recherche, seuls les dossiers qui attendent votre action sont
          affiches. Une recherche affiche tous les resultats, tous statuts
          confondus.
        </p>
      </div>

      {filtersOpen && (
        <div
          id="dossier-filters"
          className="mb-5 rounded-xl border border-gray-200 bg-white p-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="col-span-full">
              <fieldset className="border-b border-gray-100 pb-4">
                <legend className="flex items-center gap-2 font-medium text-gray-700">
                  Statuts
                </legend>
                <div className="mt-3 space-y-2">
                  {statuts.map((item) => {
                    const isSelected = selectedStatuts.includes(item.value);
                    return (
                      <label
                        key={item.value}
                        className={ROW_CLASS}
                      >
                        <input
                          type="checkbox"
                          value={item.value}
                          checked={isSelected}
                          onChange={() => onStatutToggle(item.value)}
                          aria-checked={isSelected}
                          className={CHECKBOX_CLASS}
                        />
                        <span className="min-w-0 flex-1 text-sm">{item.label}</span>
                        {isSelected && (
                          <span className="shrink-0 text-xs text-primary-strong">
                            Selectionne
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Cochez un ou plusieurs statuts. Sans selection, le filtre par
                  defaut s'applique en dehors de toute recherche.
                </p>
              </fieldset>
            </div>

            <FilterCombobox
              id="filter-region"
              label="Region"
              value={region}
              options={territoire.regions.data}
              onChange={(value) => onZoneChange('region', value)}
              placeholder="Toutes les regions"
              loading={territoire.regions.loading}
              error={territoire.regions.error}
            />

            <FilterCombobox
              id="filter-commune"
              label="Commune"
              value={commune}
              options={territoire.communes.data}
              onChange={(value) => onZoneChange('commune', value)}
              placeholder="Toutes les communes"
              loading={territoire.communes.loading}
              error={territoire.communes.error}
            />
          </div>

          {(
            territoire.regions.error ||
            territoire.communes.error
          ) && (
            <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              Impossible de charger les zones administratives.
            </p>
          )}

          <div className="mt-3 flex justify-end border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={onReset}
              disabled={!hasActiveFilters}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-gray-200 px-4 text-sm font-medium text-primary-strong transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reinitialiser les filtres
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
