import { useState } from "react";
import { useParams } from "react-router-dom";
import { useParcelle } from "../hooks/useParcelle";
import { useAuth } from "../auth/authContext";
import { estCompteVerifie } from "../services/compteVerification";
import ParcelleDetailView from "../components/map/ParcelleDetailView";
import BackButton from "../components/shared/BackButton";
import ReserverModal from "../components/demande/ReserverModal";
import VerificationRequiredModal from "../components/verification/VerificationRequiredModal";

/**
 * Page component for displaying a single parcel's detailed information.
 */
export default function OneParcelle() {
    const { id } = useParams();
    const { parcelle, loading, error } = useParcelle(id);
    const { compte } = useAuth();
    const [reserveType, setReserveType] = useState(null);
    const [verificationOpen, setVerificationOpen] = useState(false);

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
        parcelle.numero_compte !== compte?.numero_compte;

    const handleAction = (type) => {
        if (!estCompteVerifie(compte)) {
            setVerificationOpen(true);
            return;
        }

        setReserveType(type);
    };

    return (
        <div className="px-4 relative">
            <div className="mx-10 mt-2">
                <BackButton />
            </div>
            <ParcelleDetailView
                parcelle={parcelle}
                canReserve={canReserve}
                onAction={handleAction}
            />
            {reserveType && (
                <ReserverModal
                    parcelle={parcelle}
                    initialType={reserveType}
                    onClose={() => setReserveType(null)}
                />
            )}
            {verificationOpen && (
                <VerificationRequiredModal
                    compte={compte}
                    onClose={() => setVerificationOpen(false)}
                />
            )}
        </div>
    );
}
