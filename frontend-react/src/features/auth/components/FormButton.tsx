
type FormButtonProps = {
    disabled: boolean,
    loading: boolean,
    login: boolean
}

export const FormButton = (props: FormButtonProps) => {
    return (
        <>
            <button 
                type="submit"
                disabled={props.disabled || props.loading}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 mb-4">
                {props.loading && props.login ? "Connexion..." : 
                !props.loading && props.login ? "Se connecter" : 
                props.loading && !props.login ? "Inscription..." :
                "S\'inscrire"}
            </button>
        </>
    );
}