/**
 * Geocoding controller.
 *
 * Placeholder scaffolded with nodibranch; the handlers are implemented with
 * the Nominatim client and the local PostGIS suggestions in the next commits.
 */
export const getAll = async (req, res) => {
  try {
    res.status(200).json({ message: "Geocode API", data: [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
