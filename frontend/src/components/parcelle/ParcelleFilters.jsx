import FilterCombobox from './FilterCombobox';
import { STATUTS_JURIDIQUES } from '../../services/statutJuridique';

const CONTROL_CLASS =
  'mt-1 min-h-11 w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 transition-colors hover:border-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong';

/**
 * Recherche et filtres de la liste des parcelles.
 */
export default function ParcelleFilters({
  query,
  onQueryChange,
  region,
  commune,
  fokontany,
  statut,
  statutJuridique,
  onFilterChange,
  onReset,
  hasActiveFilters,
  territoire,
  statuts,
}) {
  const optionError =
    statuts.error ||
    territoire.regions.error ||
    territoire.communes.error ||
    territoire.fokontany.error;

  return (
    <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
        <div className="sm:col-span-2 lg:col-span-3 xl:col-span-2 2xl:col-span-2">
          <label
            htmlFor="parcelle-search"
            className="block text-xs font-medium text-gray-600"
          >
            Rechercher une parcelle
          </label>
          <input
            id="parcelle-search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Référence ou référence du titre"
            autoComplete="off"
            spellCheck={false}
            className={CONTROL_CLASS}
          />
        </div>

        <FilterCombobox
          id="filter-region"
          label="Région"
          value={region}
          options={territoire.regions.data}
          onChange={(value) => onFilterChange('region', value)}
          placeholder="Toutes les régions"
          loading={territoire.regions.loading}
          error={territoire.regions.error}
        />

        <FilterCombobox
          id="filter-commune"
          label="Commune"
          value={commune}
          options={territoire.communes.data}
          onChange={(value) => onFilterChange('commune', value)}
          placeholder="Toutes les communes"
          loading={territoire.communes.loading}
          error={territoire.communes.error}
        />

        <FilterCombobox
          id="filter-fokontany"
          label="Fokontany"
          value={fokontany}
          options={territoire.fokontany.data}
          onChange={(value) => onFilterChange('fokontany', value)}
          placeholder="Tous les fokontany"
          loading={territoire.fokontany.loading}
          error={territoire.fokontany.error}
        />

        <div>
          <label
            htmlFor="filter-statut"
            className="block text-xs font-medium text-gray-600"
          >
            Statut de vente
          </label>
          <select
            id="filter-statut"
            value={statut}
            onChange={(event) => onFilterChange('statut', event.target.value)}
            className={CONTROL_CLASS}
          >
            <option value="">Tous les statuts</option>
            {statuts.loading && <option disabled>Chargement…</option>}
            {statuts.data.map((item) => (
              <option key={item.code_statut} value={item.code_statut}>
                {item.libelle_statut}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-statut-juridique"
            className="block text-xs font-medium text-gray-600"
          >
            Statut judiciaire
          </label>
          <select
            id="filter-statut-juridique"
            value={statutJuridique}
            onChange={(event) =>
              onFilterChange('statut_juridique', event.target.value)
            }
            className={CONTROL_CLASS}
          >
            <option value="">Tous les statuts</option>
            {STATUTS_JURIDIQUES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {optionError && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {optionError}
        </p>
      )}

      <div className="mt-3 flex justify-end border-t border-gray-100 pt-3">
        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-gray-200 px-4 text-sm font-medium text-primary-strong transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:cursor-not-allowed disabled:opacity-40"
        >
          Réinitialiser les filtres
        </button>
      </div>
    </div>
  );
}
