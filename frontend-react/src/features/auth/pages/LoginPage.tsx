import { Link, useNavigate } from "react-router-dom";
import { FormButton } from "@features/auth/components/FormButton";
import { FormInput } from "@features/auth/components/FormInput";
import { useState } from "react";
import { login } from "../service/AuthService";


export const LoginPage = () => {
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();


    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setLoading(true);
        login(formData, onLoginError, navigate);
    }
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    }

    const onLoginError = (message: string) => {
        setError(message);
        setLoading(false);
    }

    return (
        <>
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="bg-white p-8 rounded shadow w-96">
                    <h1 className="text-2xl font-bold mb-6">Login</h1>
                    {error && (
                        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
                            {error}
                        </div>
                    )}
                    <form onSubmit={handleSubmit}>
                        <FormInput type="email" label="Email" name="email" disabled={loading} value={formData.email} onChange={handleChange} />
                        <FormInput type="password" label="Password" name="password" disabled={loading} value={formData.password} onChange={handleChange} />
                        <FormButton disabled={false} loading={loading} login={true} />
                    </form>
                    <div className="text-center">
                        <Link to="/register" className="text-blue-600 hover:text-blue-800 text-sm">
                            Pas de compte ? S'inscrire
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
