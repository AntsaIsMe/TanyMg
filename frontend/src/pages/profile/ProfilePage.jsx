import { useParams } from "react-router-dom"

export default function ProfilePage() {
    const profileId = useParams().id
    console.log(profileId);
    
    return (
        <div>
            Hello {profileId}
        </div>
    )
}