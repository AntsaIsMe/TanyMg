import { useParams } from "react-router-dom";

export default function OneParcelle() {
    const { id } = useParams();
    return (
        <div>
            <h1>One parcelle {id} </h1>
        </div>
    )
}