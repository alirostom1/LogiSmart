import { Link, useNavigate } from "react-router-dom";
import { FormButton } from "@features/auth/components/FormButton";
import { FormInput } from "@features/auth/components/FormInput";
import { useState } from "react";
import { register } from "@features/auth/service/AuthService";


export const RegisterPage = () => {
    const [formData, setFormData] = useState(
        {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: ""
        });
    const [registrationError, setRegistrationError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        setIsLoading(true);
        register(formData, onRegisterError, navigate);
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

    }

    const onRegisterError = (message: string) => {
        setRegistrationError(message);
        setIsLoading(false);
    }


    return (
        <>
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="bg-white p-8 rounded shadow w-96">
                    <h1 className="text-2xl font-bold mb-6">Register</h1>
                    {registrationError && (
                        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
                            {registrationError}
                        </div>
                    )}
                    <form onSubmit={handleSubmit}>
                        <FormInput label="Prénom" type="text" name="firstName" value={formData.firstName} disabled={false} onChange={handleChange} />
                        <FormInput label="Nom" type="text" name="lastName" disabled={false} value={formData.lastName} onChange={handleChange} />
                        <FormInput label="Téléphone" type="text" name="phone" disabled={false} value={formData.phone} onChange={handleChange} />
                        <FormInput label="Email" type="email" name="email" disabled={false} value={formData.email} onChange={handleChange} />
                        <FormInput label="Password" type="password" name="password" disabled={false} value={formData.password} onChange={handleChange} />
                        <FormInput label="Confirmer le mot de passe" type="password" name="confirmPassword" disabled={false}
                            value={formData.confirmPassword} onChange={handleChange} />
                        <FormButton disabled={isLoading} loading={isLoading} login={false} />
                    </form>
                    <div className="text-center">
                        <Link to="/login" className="text-blue-600 hover:text-blue-800 text-sm">
                            Déjà un compte ? Se connecter
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}