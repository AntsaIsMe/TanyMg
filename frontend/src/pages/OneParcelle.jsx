import { useState } from "react";
import { useParams } from "react-router-dom";
import { useParcelle } from "../hooks/useParcelle";
import { useAuth } from "../auth/authContext";
import ParcelleDetailView from "../components/map/ParcelleDetailView";
import BackButton from "../components/shared/BackButton";
import ReserverModal from "../components/demande/ReserverModal";

/**
 * Page component for displaying a single parcel's detailed information.
 */
export default function OneParcelle() {
    const { id } = useParams();
    const { parcelle, loading, error } = useParcelle(id);
    const { compte } = useAuth();
    const [reserveOpen, setReserveOpen] = useState(false);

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

    const canReserve =
        parcelle.code_statut === "disponible" &&
        compte?.code_role === "USER" &&
        compte?.verifie === true &&
        parcelle.numero_compte !== compte?.numero_compte;

    return (
        <div className="py-8 px-4">
            <div className="max-w-3xl mx-auto mb-6">
                <BackButton />
            </div>
            <ParcelleDetailView
                parcelle={parcelle}
                canReserve={canReserve}
                onReserve={() => setReserveOpen(true)}
            />
            {reserveOpen && (
                <ReserverModal
                    parcelle={parcelle}
                    onClose={() => setReserveOpen(false)}
                />
            )}
        </div>
    );
}
