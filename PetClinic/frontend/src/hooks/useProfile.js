import { useState } from "react";
import { useApi } from "./useApi.js";
import { useAuth } from "./useAuth.js";
import { useMutation } from "./useMutation.js";
import { userService } from "../services/userService.js";

export function useProfile() {
    const { user, updateUser } = useAuth();
    const [fullName, setFullName] = useState(user.fullName);
    const [validation, setValidation] = useState("");
    const [success, setSuccess] = useState("");
    const action = useMutation();
    const activity = useApi("/appointments?limit=5&sort=recent");

    function handleSubmit(event) {
        event.preventDefault();
        setValidation("");
        setSuccess("");
        const name = fullName.trim();
        if (name.length < 2) {
            setValidation("Full name is too short.");
            return;
        }
        action.run(async () => ({ data: await userService.updateProfile({ fullName: name }) }), data => {
            updateUser(data.user);
            setFullName(data.user.fullName);
            setSuccess("Profile updated successfully.");
        });
    }

    return {
        user, fullName, setFullName, error: validation || action.error, success,
        isSubmitting: action.pending, handleSubmit, activity
    };
}
