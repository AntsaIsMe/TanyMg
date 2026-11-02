// Fallback centre when the user's position is denied or unavailable:
// Vontovorona, where the demo parcelles are located (Analamanga, MG11).
export const FALLBACK_CENTER = [-18.9834508, 47.4221309];

export const useMapState = () => {
  return {
    center: FALLBACK_CENTER,
    zoom: 12,
  };
};
