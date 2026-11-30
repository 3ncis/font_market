import ApiServices from "@/core/services/ApiService";
import { ApiEndpoints } from "../utils/url_api";
import { readSuccessResponse } from "../utils/apiResponse";

interface RegisterPayload {
    name: string;
    email: string;
    password: string;
}

class ApiAuth {
    async register({ name, email, password }: RegisterPayload): Promise<unknown> {
        const response = await ApiServices.post(
            ApiEndpoints.register,
            { name, email, password },
        );
        return readSuccessResponse(response);
    }

    async login(email: string, password: string): Promise<unknown> {
        const response = await ApiServices.post(
            ApiEndpoints.login,
            { email, password },
        );
        return readSuccessResponse(response);
    }

    async loginWithGoogle(credential: string): Promise<unknown> {
        const response = await ApiServices.post(
            ApiEndpoints.googleLogin,
            { credential },
        );
        const result: unknown = readSuccessResponse(response);
        if (
            typeof result !== "object" ||
            result === null ||
            !("code" in result) ||
            typeof result.code !== "string"
        ) {
            throw new TypeError("The Google sign-in API did not return a login code.");
        }

        return this.exchangeGoogleLoginCode(result.code);
    }

    async exchangeGoogleLoginCode(code: string): Promise<unknown> {
        if (!/^[a-f\d]{64}$/i.test(code)) {
            throw new TypeError("A valid Google login code is required.");
        }

        const response = await ApiServices.post(
            ApiEndpoints.googleLoginCodeExchange,
            { code },
        );
        return readSuccessResponse(response);
    }

    async getCurrentUser(): Promise<unknown> {
        const response = await ApiServices.get(ApiEndpoints.currentUser, {
            params: { _: Date.now() },
            headers: {
                "Cache-Control": "no-cache, no-store",
                Pragma: "no-cache",
            },
        });
        return readSuccessResponse(response);
    }
}

export default new ApiAuth();
