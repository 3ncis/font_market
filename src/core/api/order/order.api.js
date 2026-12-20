import ApiServices from "@/core/services/ApiService";
import { ApiEndpoints } from "../../utils/url_api";
import { readSuccessResponse } from "../../utils/apiResponse";

const objectIdPattern = /^[a-f\d]{24}$/i;
const paymentMethods = ["bank_transfer", "credit_card", "e_wallet", "qris", "midtrans"];

class ApiOrder {
    async getAll() {
        return readSuccessResponse(await ApiServices.get(ApiEndpoints.orders));
    }

    async getPending() {
        return readSuccessResponse(await ApiServices.get(ApiEndpoints.pendingOrders));
    }

    async getById(id) {
        if (typeof id !== "string" || !objectIdPattern.test(id)) {
            throw new TypeError("A valid order ID is required.");
        }
        return readSuccessResponse(await ApiServices.get(ApiEndpoints.orderById(id)));
    }

    async create(fontIds, paymentMethod, buyer, checkoutKey) {
        if (
            !Array.isArray(fontIds) ||
            fontIds.length < 1 ||
            fontIds.length > 50 ||
            new Set(fontIds).size !== fontIds.length ||
            fontIds.some((id) => typeof id !== "string" || !objectIdPattern.test(id))
        ) {
            throw new TypeError("An order requires 1–50 unique font IDs.");
        }
        if (!paymentMethods.includes(paymentMethod)) {
            throw new TypeError("A supported payment method is required.");
        }
        if (
            !buyer ||
            typeof buyer.fullName !== "string" ||
            typeof buyer.email !== "string" ||
            typeof buyer.whatsapp !== "string" ||
            typeof buyer.company !== "string"
        ) {
            throw new TypeError("Complete buyer details are required.");
        }
        if (typeof checkoutKey !== "string" || !/^[a-f\d-]{36}$/i.test(checkoutKey)) {
            throw new TypeError("A valid checkout key is required.");
        }
        return readSuccessResponse(await ApiServices.post(ApiEndpoints.orders, {
            font_ids: fontIds,
            payment_method: paymentMethod,
            checkout_key: checkoutKey,
            buyer: {
                name: buyer.fullName.trim(),
                email: buyer.email.trim(),
                whatsapp: buyer.whatsapp.trim(),
                company: buyer.company.trim(),
            },
        }));
    }

    async updateBuyerDetails(orderId, buyer) {
        if (typeof orderId !== "string" || !objectIdPattern.test(orderId)) {
            throw new TypeError("A valid order ID is required.");
        }
        return readSuccessResponse(await ApiServices.patch(
            ApiEndpoints.orderBuyer(orderId),
            {
                buyer: {
                    name: buyer.fullName.trim(),
                    email: buyer.email.trim(),
                    whatsapp: buyer.whatsapp.trim(),
                    company: buyer.company.trim(),
                },
            },
        ));
    }
}

export default new ApiOrder();
