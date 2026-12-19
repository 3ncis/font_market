const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (!configuredApiBaseUrl) {
    throw new Error("VITE_API_BASE_URL must be configured before using the API.");
}

let parsedApiBaseUrl: URL;

try {
    parsedApiBaseUrl = new URL(configuredApiBaseUrl);
} catch {
    throw new Error("VITE_API_BASE_URL must be a valid absolute URL.");
}

if (parsedApiBaseUrl.protocol !== "http:" && parsedApiBaseUrl.protocol !== "https:") {
    throw new Error("VITE_API_BASE_URL must use HTTP or HTTPS.");
}

if (parsedApiBaseUrl.search || parsedApiBaseUrl.hash) {
    throw new Error("VITE_API_BASE_URL cannot contain a query string or fragment.");
}

if (
    import.meta.env.PROD &&
    parsedApiBaseUrl.protocol !== "https:" &&
    !["localhost", "127.0.0.1", "[::1]"].includes(parsedApiBaseUrl.hostname)
) {
    throw new Error("VITE_API_BASE_URL must use HTTPS in production.");
}

export const ApiBaseUrl = configuredApiBaseUrl.replace(/\/+$/, "");

export const ApiEndpoints = {
    register: "/auth/register",
    login: "/auth/login",
    googleLogin: "/auth/login/google",
    googleLoginCodeExchange: "/auth/login/google/exchange",
    currentUser: "/auth/me",
    adminUsers: "/admin/users",
    adminUserStatus: (userId: string) =>
        `/admin/users/${encodeURIComponent(userId)}/status`,
    adminCreatorRequests: "/admin/designer-requests",
    approveCreatorRequest: (requestId: string) =>
        `/admin/designer-requests/${encodeURIComponent(requestId)}/approve`,
    rejectCreatorRequest: (requestId: string) =>
        `/admin/designer-requests/${encodeURIComponent(requestId)}/reject`,
    validateCreatorRegistrationToken: "/auth/register-designer/validate",
    registerCreatorWithToken: "/auth/register-designer",
    adminPayments: "/admin/payments",
    approvePaymentManually: (paymentId: string) =>
        `/admin/payments/${encodeURIComponent(paymentId)}/approve`,
    rejectPayment: (paymentId: string) =>
        `/admin/payments/${encodeURIComponent(paymentId)}/reject`,
    fonts: "/fonts",
    orders: "/orders",
    orderById: (id: string) => `/orders/${encodeURIComponent(id)}`,
    pendingOrders: "/orders/pending",
    orderBuyer: (id: string) => `/orders/${encodeURIComponent(id)}/buyer`,
    paymentConfig: "/payments/config",
    checkout: "/payments/checkout",
    syncPaymentStatus: (orderId: string) =>
        `/payments/sync/${encodeURIComponent(orderId)}`,
    fontBySlug: (slug: string) => `/fonts/${encodeURIComponent(slug)}`,
    designers: "/designer",
    registerCreator: "/designer/register",
    designerRequests: "/designer/requests",
    myDesignerRequest: "/designer/requests/mine",
    fontCategories: "/fonts/categories",
    myFonts: "/fonts/mine",
    fontReviewQueue: "/fonts/review-queue",
    fontReviewDetail: (id: string) =>
        `/fonts/review-queue/${encodeURIComponent(id)}`,
    fontReviewFamilyPreview: (id: string, index: number) =>
        `/fonts/review-queue/${encodeURIComponent(id)}/families/${index}/preview`,
    fontFamilyFile: (id: string, index: number) =>
        `/fonts/${encodeURIComponent(id)}/families/${index}/file`,
    submitFont: (id: string) => `/fonts/${encodeURIComponent(id)}/submit`,
    reviewFont: (id: string) => `/fonts/${encodeURIComponent(id)}/review`,
    collection: "/collections",
    collectionFontById: (fontId: string) =>
        `/collections/${encodeURIComponent(fontId)}`,
} as const;

export const Asset = `${ApiBaseUrl}${ApiEndpoints.fonts}`;
