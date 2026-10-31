# Search Suggestions Implementation Plan

## Context
Implement a real-time suggestion dropdown for the map search bar. To meet the current requirement, searches will be constrained to the Antananarivo area.

## Proposed Approach
We will leverage the Nominatim API's ability to return multiple results and implement a debounced search to avoid API rate limiting.

### Architecture
- **Hooks**: 
    - Update `useGeocoding.js` to support fetching a list of results.
    - Introduce a debouncing mechanism to trigger searches only after the user stops typing.
- **Components**:
    - `src/components/map/SearchSuggestions.jsx`: A new modular component to render the result list.
    - `src/components/map/SearchBox.jsx`: Modified to manage suggestion state and trigger the dropdown.

### Critical Files
- `frontend/src/hooks/useGeocoding.js`: Modified to return multiple results.
- `frontend/src/components/map/SearchSuggestions.jsx`: New component for the dropdown.
- `frontend/src/components/map/SearchBox.jsx`: Integration and state management.

## Implementation Steps

### 1. Geocoding Hook Update
- Update `useGeocoding.js` to include a `getSuggestions` function.
- Append " Antananarivo" to the query to restrict results.
- Return a list of objects: `{ display_name: string, coords: [lat, lon] }`.
- **Commit**: `feat(map): add getSuggestions to useGeocoding hook`

### 2. Suggestions Component
- Create `src/components/map/SearchSuggestions.jsx`.
- Implement a Tailwind-styled list with hover states and responsiveness.
- Each item triggers the `onLocationFound` callback.
- **Commit**: `feat(map): add SearchSuggestions component`

### 3. SearchBox Integration
- Add state for `suggestions` and `isDropdownOpen`.
- Implement a debounced effect: when `query` changes $\rightarrow$ wait 300ms $\rightarrow$ call `getSuggestions`.
- Render `SearchSuggestions` absolutely below the input field.
- **Commit**: `feat(map): integrate search suggestions into SearchBox`

## Verification Plan
1. **Functional Test**: Type "Analakely" and verify a list of suggestions appears.
2. **Constraint Test**: Search for a city outside Madagascar and verify that results are still limited/focused on Antananarivo.
3. **UI Test**: Verify the dropdown is responsive and doesn't overflow the screen.
4. **Performance Test**: Verify that API calls are debounced (not firing on every single keystroke).
