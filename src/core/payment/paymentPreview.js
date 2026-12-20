import { defineStore } from "pinia";

const STORAGE_KEY = "fontstore.pendingOrder";
const objectIdPattern = /^[a-f\d]{24}$/i;
const paymentMethods = ["bank_transfer", "credit_card", "e_wallet", "qris", "midtrans"];

function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readPendingOrder() {
    if (typeof window === "undefined") return null;
    try {
        const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
        if (
            !isRecord(value) ||
            typeof value.orderId !== "string" ||
            !objectIdPattern.test(value.orderId) ||
            typeof value.paymentId !== "string" ||
            !objectIdPattern.test(value.paymentId) ||
            typeof value.expiredAt !== "string" ||
            !Number.isFinite(Date.parse(value.expiredAt)) ||
            !paymentMethods.includes(value.paymentMethod) ||
            !Array.isArray(value.fontIds) ||
            value.fontIds.some((id) => typeof id !== "string" || !objectIdPattern.test(id))
        ) {
            return null;
        }
        return {
            orderId: value.orderId,
            paymentId: value.paymentId,
            expiredAt: value.expiredAt,
            paymentMethod: value.paymentMethod,
            fontIds: [...new Set(value.fontIds)],
            serverTimeOffsetMs: Number(value.serverTimeOffsetMs) || 0,
        };
    } catch (error) {
        console.error("Data order lokal tidak dapat dibaca:", error);
        return null;
    }
}

export const usePaymentPreviewStore = defineStore("paymentPreview", {
    state: () => ({ preview: null, pendingOrder: readPendingOrder() }),
    actions: {
        setPreview(preview) {
            this.preview = preview;
        },
        setPendingOrder(order) {
            const pendingOrder = {
                orderId: order.orderId,
                paymentId: order.paymentId,
                expiredAt: order.expiredAt,
                paymentMethod: order.paymentMethod,
                fontIds: [...order.fontIds],
                serverTimeOffsetMs: order.serverTimeOffsetMs ?? 0,
            };
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pendingOrder));
            this.pendingOrder = pendingOrder;
        },
        clearPendingOrder() {
            this.pendingOrder = null;
            window.localStorage.removeItem(STORAGE_KEY);
        },
        clearPreview() {
            this.preview = null;
        },
    },
});

export function createDemoQrSvg() {
    return "";
}
