<template>
    <AppLayout>
        <main class="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-10 sm:px-6 lg:px-10">
            <p class="font-['Geist'] text-xs text-[#68686C]">Akun / Pembayaran Berjalan</p>
            <div class="mt-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 class="font-['Crimson_Pro'] text-4xl font-semibold text-[#121214]">
                        Pembayaran Berjalan
                    </h1>
                    <p class="mt-2 max-w-2xl font-['Geist'] text-sm leading-relaxed text-[#68686C]">
                        Lihat order yang belum dibayar atau masih menunggu konfirmasi pembayaran.
                    </p>
                </div>
                <button
                    type="button"
                    class="inline-flex h-10 items-center justify-center rounded border border-[#D1C9B8] px-4 font-['Geist'] text-sm font-medium text-[#121214] transition hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-60"
                    :disabled="isLoading"
                    @click="loadOrders"
                >
                    {{ isLoading ? 'Memuat...' : 'Muat ulang' }}
                </button>
            </div>

            <p
                v-if="errorMessage"
                class="mt-6 rounded border border-[#D9A49D] bg-[#FFF8F6] px-4 py-3 font-['Geist'] text-sm text-[#9A3D32]"
                role="alert"
            >
                {{ errorMessage }}
            </p>

            <div
                v-else-if="isLoading"
                class="mt-8 rounded border border-[#E2E2E4] bg-white px-5 py-12 text-center font-['Geist'] text-sm text-[#68686C]"
                role="status"
            >
                Memuat pembayaran...
            </div>

            <div
                v-else-if="orders.length === 0"
                class="mt-8 rounded border border-[#E2E2E4] bg-white px-5 py-12 text-center"
            >
                <h2 class="font-['Geist'] text-base font-semibold text-[#121214]">
                    Tidak ada pembayaran yang sedang berjalan
                </h2>
                <p class="mt-2 font-['Geist'] text-sm text-[#68686C]">
                    Order yang belum dibayar akan muncul di halaman ini.
                </p>
                <RouterLink
                    :to="{ name: 'catalog' }"
                    class="mt-5 inline-flex h-10 items-center justify-center rounded bg-[#121214] px-4 font-['Geist'] text-sm font-semibold text-white transition hover:bg-[#343438]"
                >
                    Jelajahi katalog
                </RouterLink>
            </div>

            <ul v-else class="mt-8 space-y-4">
                <li
                    v-for="order in orders"
                    :key="order.id"
                    class="rounded border border-[#E2E2E4] bg-white p-5 sm:p-6"
                >
                    <div class="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div class="min-w-0">
                            <div class="flex flex-wrap items-center gap-2">
                                <h2 class="font-['Geist'] text-base font-semibold text-[#121214]">
                                    Order {{ order.code }}
                                </h2>
                                <span class="rounded-full bg-[#FFF5DF] px-3 py-1 font-['Geist'] text-xs font-medium text-[#745710]">
                                    Menunggu pembayaran
                                </span>
                            </div>
                            <dl class="mt-3 grid gap-x-8 gap-y-2 font-['Geist'] text-sm sm:grid-cols-2">
                                <div>
                                    <dt class="text-xs text-[#8F897F]">Total</dt>
                                    <dd class="mt-1 font-medium text-[#121214]">
                                        {{ formatPrice(order.total) }}
                                    </dd>
                                </div>
                                <div>
                                    <dt class="text-xs text-[#8F897F]">Metode pembayaran</dt>
                                    <dd class="mt-1 text-[#343438]">
                                        {{ formatPaymentMethod(order.payment.payment_method) }}
                                    </dd>
                                </div>
                                <div>
                                    <dt class="text-xs text-[#8F897F]">Dibuat</dt>
                                    <dd class="mt-1 text-[#343438]">
                                        {{ formatDate(order.created_at) }}
                                    </dd>
                                </div>
                                <div>
                                    <dt class="text-xs text-[#8F897F]">Batas pembayaran</dt>
                                    <dd class="mt-1 text-[#343438]">
                                        {{ formatDate(order.expired_at) }}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                        <RouterLink
                            :to="{ name: 'payment-confirmation', query: { orderId: order.id } }"
                            class="inline-flex h-11 shrink-0 items-center justify-center rounded bg-[#121214] px-5 font-['Geist'] text-sm font-semibold text-white transition hover:bg-[#343438]"
                        >
                            Lihat pembayaran
                        </RouterLink>
                    </div>
                </li>
            </ul>
        </main>
    </AppLayout>
</template>

<script>
import { defineComponent } from 'vue';
import { RouterLink } from 'vue-router';
import AppLayout from '@/components/layout/applayout.vue';
import ApiOrder from '@/core/api/order/order.api';

function isPendingPaymentOrder(order) {
    return (
        order &&
        typeof order === 'object' &&
        typeof order.id === 'string' &&
        order.status === 'pending' &&
        order.payment &&
        order.payment.gateway_status === 'pending'
    );
}

export default defineComponent({
    name: 'PendingOrdersView',
    components: { AppLayout, RouterLink },

    data() {
        return {
            orders: [],
            isLoading: true,
            errorMessage: '',
        };
    },

    mounted() {
        void this.loadOrders();
    },

    methods: {
        async loadOrders() {
            this.isLoading = true;
            this.errorMessage = '';

            try {
                const result = await ApiOrder.getPending();
                if (!Array.isArray(result)) {
                    throw new TypeError('The orders API returned an invalid response.');
                }
                this.orders = result.filter(isPendingPaymentOrder);
            } catch (error) {
                console.error('Gagal memuat pembayaran berjalan:', error);
                this.errorMessage =
                    error?.response?.data?.message ||
                    'Daftar pembayaran tidak dapat dimuat. Silakan coba kembali.';
            } finally {
                this.isLoading = false;
            }
        },

        formatPrice(value) {
            return new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                maximumFractionDigits: 0,
            }).format(Number(value) || 0);
        },

        formatDate(value) {
            const timestamp = Date.parse(value);
            if (!Number.isFinite(timestamp)) return '-';
            return new Intl.DateTimeFormat('id-ID', {
                dateStyle: 'medium',
                timeStyle: 'short',
            }).format(timestamp);
        },

        formatPaymentMethod(value) {
            return (
                {
                    bank_transfer: 'Transfer bank',
                    credit_card: 'Kartu kredit',
                    e_wallet: 'E-wallet',
                    qris: 'QRIS',
                }[value] || 'Pembayaran'
            );
        },
    },
});
</script>
