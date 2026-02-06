

type FormInputProps = {
    type: string,
    name: string,
    label: string,
    disabled: boolean,
    value: string,
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export const FormInput = (props: FormInputProps) => {
    return(
       <>
        <div className="mb-4">
            <label className="block mb-2">{props.label}</label>
            <input 
                type={props.type}
                name={props.name}
                className="w-full px-3 py-2 border rounded"
                disabled={props.disabled}
                value={props.value}
                onChange={props.onChange}
                />
            </div>
       </>
    );
}