/**
 * Read-only access to the administrative boundaries used by the filters.
 */
import { listAdminAreas } from "../services/adminAreaResolver.js";

function firstString(value) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

async function sendAreas(level, req, res) {
  try {
    const data = await listAdminAreas(level, {
      regionCode: firstString(req.query.regionCode),
      communeCode: firstString(req.query.communeCode),
    });

    return res.status(200).json({
      message: "territories fetched successfully",
      data,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "internal server error" });
  }
}

export const getRegions = (req, res) => sendAreas("region", req, res);

export const getCommunes = (req, res) => sendAreas("commune", req, res);

export const getFokontany = (req, res) => sendAreas("fokontany", req, res);
