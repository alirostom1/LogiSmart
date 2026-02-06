/**
 * Extracts a user-friendly error message from various error types.
 * Handles Axios errors, standard Error objects, and unknown errors.
 */
export const extractErrorMessage = (error: unknown, fallback: string): string => {
    if (error && typeof error === 'object') {
        const axiosError = error as { response?: { data?: { message?: string } } };
        if (axiosError.response?.data?.message) {
            return axiosError.response.data.message;
        }

        if ('message' in error && typeof (error as Error).message === 'string') {
            return (error as Error).message;
        }
    }

    return fallback;
};
