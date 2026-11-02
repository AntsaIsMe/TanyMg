import { useParams } from "react-router-dom";
import { useParcelle } from "../hooks/useParcelle";
import ParcelleDetailView from "../components/map/ParcelleDetailView";

/**
 * Page component for displaying a single parcel's detailed information.
 */
export default function OneParcelle() {
    const { id } = useParams();
    const { parcelle, loading, error } = useParcelle(id);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-gray-500 animate-pulse">Chargement des détails de la parcelle...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-red-500 p-4 bg-red-50 rounded-lg border border-red-200">
                    {error}
                </div>
            </div>
        );
    }

    if (!parcelle) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-gray-500">Parcelle non trouvée.</div>
            </div>
        );
    }

    return (
        <div className="py-12 px-4">
            <ParcelleDetailView parcelle={parcelle} />
        </div>
    );
}
