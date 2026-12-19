import ApiServices from "@/core/services/ApiService";
import { ApiEndpoints } from "@/core/utils/url_api";
import { readSuccessResponse } from "@/core/utils/apiResponse";

export type PaymentStatus = "pending" | "success" | "failed" | "expired" | "rejected";

export interface AdminPayment {
    id: string;
    order_id: string;
    user_id: string;
    user: { id: string; name: string; email: string } | null;
    buyer: { name: string; email: string; whatsapp: string; company: string } | null;
    amount: number | null;
    order_status: string | null;
    payment_mode: "gateway" | "manual";
    approval_required: boolean;
    reference_number: string;
    payment_method: string;
    gateway_status: PaymentStatus;
    expired_at: string;
    paid_at: string | null;
    created_at: string;
    items: { font_name: string; font_slug: string; price: number }[];
}

export interface PaymentVerificationResult {
    payment: { id: string; order_id: string; gateway_status: PaymentStatus; paid_at: string | null };
    order: { id: string; status: string; paid_at: string | null };
    collection: { confirmed: boolean; expected_items: number; found_items: number };
}

class AdminPaymentApi {
    async list(params: {
        status: "all" | PaymentStatus;
        search: string;
        page: number;
        limit: number;
    }): Promise<{
        items: AdminPayment[];
        manual_approval_enabled: boolean;
        meta: { page: number; limit: number; total: number; total_pages: number };
    }> {
        const response = await ApiServices.get(ApiEndpoints.adminPayments, { params });
        const result = readSuccessResponse(response) as {
            items: AdminPayment[];
            manual_approval_enabled: boolean;
            meta: { page: number; limit: number; total: number; total_pages: number };
        };
        if (!result || !Array.isArray(result.items) || !result.meta) {
            throw new TypeError("Admin payment API returned an invalid response.");
        }
        return result;
    }

    async approveManually(paymentId: string): Promise<PaymentVerificationResult> {
        const response = await ApiServices.post(ApiEndpoints.approvePaymentManually(paymentId));
        return readSuccessResponse(response) as PaymentVerificationResult;
    }

    async reject(paymentId: string, reason: string): Promise<PaymentVerificationResult> {
        const response = await ApiServices.post(ApiEndpoints.rejectPayment(paymentId), { reason });
        return readSuccessResponse(response) as PaymentVerificationResult;
    }
}

export default new AdminPaymentApi();
