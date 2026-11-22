import ApiServices from "@/core/services/ApiService";
import { ApiEndpoints } from "@/core/utils/url_api";
import { readSuccessResponse } from "@/core/utils/apiResponse";

interface RegistrationPayload {
    display_name: string;
    website: string;
    instagram: string;
    bio: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

class CreatorRegistrationApi {
    async register(payload: RegistrationPayload): Promise<void> {
        const response = await ApiServices.post(
            ApiEndpoints.registerCreator,
            payload,
        );
        readSuccessResponse(response);
    }
}

export default new CreatorRegistrationApi();
