import ApiServices from "@/core/services/ApiService";
import { ApiEndpoints } from "../../utils/url_api";
import { readSuccessResponse } from "../../utils/apiResponse";

const objectIdPattern = /^[a-f\d]{24}$/i;
const paymentMethods = ["bank_transfer", "credit_card", "e_wallet", "qris", "midtrans"];

class ApiPayment {
    async getConfig() {
        return readSuccessResponse(await ApiServices.get(ApiEndpoints.paymentConfig));
    }

    async createCheckout(orderId, paymentMethod) {
        if (typeof orderId !== "string" || !objectIdPattern.test(orderId)) {
            throw new TypeError("A valid order ID is required for checkout.");
        }
        if (!paymentMethods.includes(paymentMethod)) {
            throw new TypeError("A supported payment method is required for checkout.");
        }
        return readSuccessResponse(await ApiServices.post(ApiEndpoints.checkout, {
            order_id: orderId,
            payment_method: paymentMethod,
        }));
    }

    async syncStatus(orderId) {
        if (typeof orderId !== "string" || !objectIdPattern.test(orderId)) {
            throw new TypeError("A valid order ID is required to sync payment status.");
        }
        return readSuccessResponse(await ApiServices.post(
            ApiEndpoints.syncPaymentStatus(orderId),
        ));
    }
}

export default new ApiPayment();
