<template>
    <AppLayout>
        <section class="mx-auto w-full max-w-[1600px] px-4 pb-9 pt-10 sm:px-6 lg:px-20 lg:pt-10">
            <p class="font-['Geist'] text-xs leading-[18.6px] text-[#68686C]">
                Katalog font / Checkout / Konfirmasi
            </p>
        </section>

        <PaymentStatus
            :status="paymentStatus"
            :order="transactionDetails"
        />

        <!-- <div class="mx-auto -mt-10 w-full max-w-[1600px] px-4 pb-5 text-center sm:px-6 lg:px-20">
            <RouterLink
                :to="{ name: 'pending-orders' }"
                class="font-['Geist'] text-sm font-semibold text-[#68686C] underline underline-offset-4 transition hover:text-[#121214]"
            >
                Lihat pembayaran yang sedang berjalan
            </RouterLink>
        </div> -->

        <div v-if="transactionOrder && !showPaymentModal && paymentStatus === 'pending'" class="mx-auto -mt-10 w-full max-w-[1600px] px-4 pb-16 text-center sm:px-6 lg:px-20">
            <button type="button"
                class="inline-flex h-11 items-center justify-center rounded bg-[#121214] px-5 font-['Geist'] text-sm font-semibold text-white transition hover:bg-[#343438]"
                @click="resumePayment">
                Lanjutkan pembayaran
            </button>
        </div>

        <p v-if="loadError" role="alert"
            class="mx-auto mb-8 w-[calc(100%-2rem)] max-w-[1440px] rounded border border-[#D9A49D] bg-[#FFF8F6] px-4 py-3 font-['Geist'] text-sm text-[#9A3D32] sm:w-[calc(100%-3rem)] lg:w-[calc(100%-10rem)]">
            {{ loadError }}
        </p>

        <div v-if="paymentPreparationError" role="alert"
            class="mx-auto mb-8 flex w-[calc(100%-2rem)] max-w-[1440px] flex-col gap-3 rounded border border-[#D9A49D] bg-[#FFF8F6] px-4 py-3 sm:w-[calc(100%-3rem)] lg:w-[calc(100%-10rem)]">
            <p class="font-['Geist'] text-sm text-[#9A3D32]">
                {{ paymentPreparationError }}
            </p>
            <button v-if="transactionOrder && paymentStatus === 'pending'" type="button"
                class="w-fit font-['Geist'] text-sm font-semibold text-[#121214] underline underline-offset-4 disabled:opacity-50"
                :disabled="isCheckingOrder" @click="refreshOrder()">
                {{ isCheckingOrder ? 'Memeriksa status...' : 'Coba periksa status lagi' }}
            </button>
        </div>

        <Teleport to="body">
            <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0"
                enter-to-class="opacity-100" leave-active-class="transition-opacity duration-200"
                leave-from-class="opacity-100" leave-to-class="opacity-0">
                <div v-if="showPaymentModal && paymentPreview"
                    class="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[rgba(18,18,20,0.55)] p-3 sm:p-6"
                    @click.self="requestClosePaymentModal">
                    <section
                        class="relative my-auto max-h-[94vh] w-full max-w-[960px] overflow-y-auto rounded-lg border border-[#E2E2E4] bg-white p-5 shadow-2xl sm:p-8"
                        role="dialog" aria-modal="true" aria-labelledby="payment-modal-title">
                        <button type="button"
                            class="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded border border-[#E2E2E4] text-2xl leading-none text-[#68686C] transition hover:bg-[#F6F6F5] hover:text-[#121214]"
                            aria-label="Tutup popup pembayaran" @click="requestClosePaymentModal">
                            ×
                        </button>

                        <div class="pr-12">
                            <p class="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#68686C]">
                                <span v-if="manualPaymentApproval">Pembayaran manual</span>
                                <span v-else>Pembayaran aman melalui Midtrans</span>
                            </p>
                            <h2 id="payment-modal-title"
                                class="mt-2 font-['Crimson_Pro'] text-3xl font-semibold text-[#121214] sm:text-4xl">
                                {{ paymentMethodTitle }}
                            </h2>
                            <p class="mt-2 font-['Geist'] text-sm leading-relaxed text-[#68686C]">
                                <span v-if="manualPaymentApproval">
                                    Pesanan menunggu pembayaran dan verifikasi manual oleh admin.
                                </span>
                                <span v-else>
                                    Pilih metode pembayaran di jendela Midtrans yang aman untuk menyelesaikan transaksi.
                                </span>
                            </p>
                        </div>

                        <div class="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                            <div class="flex min-w-0 flex-col gap-6">
                                <section class="rounded border border-[#E2E2E4] p-4 sm:p-5">
                                    <h3 class="font-['Geist'] text-sm font-semibold text-[#121214]">
                                        Data pembeli
                                    </h3>
                                    <dl class="mt-4 grid grid-cols-1 gap-x-5 gap-y-3 text-sm sm:grid-cols-2">
                                        <div>
                                            <dt class="font-['Geist'] text-xs text-[#8F897F]">Nama</dt>
                                            <dd class="mt-1 break-words font-['Geist'] text-[#121214]">
                                                {{ paymentPreview.buyer.fullName }}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt class="font-['Geist'] text-xs text-[#8F897F]">Email</dt>
                                            <dd class="mt-1 break-words font-['Geist'] text-[#121214]">
                                                {{ paymentPreview.buyer.email }}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt class="font-['Geist'] text-xs text-[#8F897F]">WhatsApp</dt>
                                            <dd class="mt-1 break-words font-['Geist'] text-[#121214]">
                                                {{ paymentPreview.buyer.whatsapp }}
                                            </dd>
                                        </div>
                                        <div v-if="paymentPreview.buyer.company">
                                            <dt class="font-['Geist'] text-xs text-[#8F897F]">Studio / perusahaan</dt>
                                            <dd class="mt-1 break-words font-['Geist'] text-[#121214]">
                                                {{ paymentPreview.buyer.company }}
                                            </dd>
                                        </div>
                                    </dl>
                                </section>

                                <section class="rounded border border-[#E2E2E4] p-4 sm:p-5">
                                    <div class="flex items-center justify-between gap-4">
                                        <h3 class="font-['Geist'] text-sm font-semibold text-[#121214]">
                                            Ringkasan pesanan
                                        </h3>
                                        <span class="font-mono text-[10px] uppercase text-[#68686C]">
                                            {{ paymentPreview.items.length }} font
                                        </span>
                                    </div>

                                    <div class="mt-4 divide-y divide-[#E2E2E4]">
                                        <div v-for="item in paymentPreview.items" :key="item.id"
                                            class="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                            <div class="min-w-0">
                                                <p
                                                    class="break-words font-['Geist'] text-sm font-medium text-[#121214]">
                                                    {{ item.name }}
                                                </p>
                                                <p class="mt-1 font-['Geist'] text-xs text-[#68686C]">
                                                    {{ item.license }}
                                                </p>
                                            </div>
                                            <span class="shrink-0 font-['Geist'] text-sm text-[#121214]">
                                                {{ formatPrice(item.price) }}
                                            </span>
                                        </div>
                                    </div>

                                    <div class="mt-4 flex flex-col gap-2 border-t border-[#E2E2E4] pt-4">
                                        <div class="flex justify-between gap-4 font-['Geist'] text-sm text-[#68686C]">
                                            <span>Subtotal</span>
                                            <span>{{ formatPrice(paymentPreview.subtotal) }}</span>
                                        </div>
                                        <div v-if="paymentPreview.serviceFee"
                                            class="flex justify-between gap-4 font-['Geist'] text-sm text-[#68686C]">
                                            <span>Biaya layanan</span>
                                            <span>{{ formatPrice(paymentPreview.serviceFee) }}</span>
                                        </div>
                                        <div
                                            class="flex justify-between gap-4 pt-1 font-['Geist'] text-base font-semibold text-[#121214]">
                                            <span>Total</span>
                                            <span>{{ formatPrice(paymentPreview.total) }}</span>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            <aside v-if="manualPaymentApproval" class="flex flex-col items-center rounded bg-[#F6F6F5] p-5 text-center sm:p-6">
                                <h3 class="font-['Geist'] text-sm font-semibold text-[#121214]">
                                    Menunggu konfirmasi admin
                                </h3>
                                <p class="mt-2 font-['Geist'] text-xs leading-relaxed text-[#68686C]">
                                    Silakan ikuti instruksi pembayaran dari admin. Setelah pembayaran Anda diperiksa,
                                    admin akan menyetujui pesanan dan font akan masuk ke Koleksi Saya.
                                </p>
                                <dl v-if="transactionOrder?.payment?.reference_number" class="mt-5 w-full rounded border border-[#E2E2E4] bg-white p-3 text-left">
                                    <dt class="font-['Geist'] text-xs text-[#68686C]">Referensi pembayaran</dt>
                                    <dd class="mt-1 break-all font-mono text-xs font-semibold text-[#121214]">
                                        {{ transactionOrder.payment.reference_number }}
                                    </dd>
                                </dl>
                                <p v-if="paymentPreparationError" role="alert"
                                    class="mt-4 font-['Geist'] text-xs leading-relaxed text-[#9A3D32]">
                                    {{ paymentPreparationError }}
                                </p>
                                <button type="button"
                                    class="mt-6 inline-flex h-12 w-full max-w-[280px] items-center justify-center rounded bg-[#121214] px-4 font-['Geist'] text-sm font-semibold text-white transition hover:bg-[#343438] disabled:cursor-not-allowed disabled:opacity-50"
                                    :disabled="isCheckingOrder"
                                    @click="refreshOrder()">
                                    {{ isCheckingOrder ? 'Memeriksa status...' : 'Periksa status pembayaran' }}
                                </button>
                            </aside>
                            <aside v-else class="flex flex-col items-center rounded bg-[#F6F6F5] p-5 text-center sm:p-6">
                                <h3 class="font-['Geist'] text-sm font-semibold text-[#121214]">
                                    Pembayaran melalui Midtrans
                                </h3>
                                <p class="mt-2 font-['Geist'] text-xs leading-relaxed text-[#68686C]">
                                    Pilih metode pembayaran di jendela Snap yang aman.
                                </p>
                                <p v-if="paymentPreparationError" role="alert"
                                    class="mt-4 font-['Geist'] text-xs leading-relaxed text-[#9A3D32]">
                                    {{ paymentPreparationError }}
                                </p>
                                <button type="button"
                                    class="mt-6 inline-flex h-12 w-full max-w-[280px] items-center justify-center rounded bg-[#121214] px-4 font-['Geist'] text-sm font-semibold text-white transition hover:bg-[#343438] disabled:cursor-not-allowed disabled:opacity-50"
                                    :disabled="isPreparingPayment"
                                    @click="resumePayment">
                                    {{ isPreparingPayment
                                        ? 'Menyiapkan pembayaran...'
                                        : paymentCheckout
                                            ? 'Lanjutkan ke pembayaran'
                                            : 'Coba siapkan pembayaran lagi' }}
                                </button>
                            </aside>
                            <!--
                            <aside class="flex flex-col items-center rounded bg-[#F6F6F5] p-5 text-center sm:p-6">
                                <template v-if="paymentPreview.paymentMethod === 'qris'">
                                    <h3 class="font-['Geist'] text-sm font-semibold text-[#121214]">
                                        QRIS demo
                                    </h3>
                                    <p class="mt-2 font-['Geist'] text-xs leading-relaxed text-[#9A3D32]">
                                        Bukan QR pembayaran. Jangan pindai untuk membayar.
                                    </p>
                                    <div class="mt-4 w-full max-w-[280px] rounded bg-white p-3">
                                        <svg class="h-auto w-full" viewBox="0 0 260 300" role="img"
                                            aria-label="Ilustrasi QR demo yang tidak dapat digunakan untuk membayar">
                                            <rect width="260" height="300" rx="8" fill="#F6F6F5" />
                                            <g fill="#121214">
                                                <rect x="14" y="14" width="72" height="72" />
                                                <rect x="26" y="26" width="48" height="48" fill="#F6F6F5" />
                                                <rect x="38" y="38" width="24" height="24" />
                                                <rect x="174" y="14" width="72" height="72" />
                                                <rect x="186" y="26" width="48" height="48" fill="#F6F6F5" />
                                                <rect x="198" y="38" width="24" height="24" />
                                                <rect x="14" y="174" width="72" height="72" />
                                                <rect x="26" y="186" width="48" height="48" fill="#F6F6F5" />
                                                <rect x="38" y="198" width="24" height="24" />
                                                <path
                                                    d="M102 14h12v12h-12zM126 14h12v12h-12zM102 38h12v12h-12zM138 38h12v12h-12zM102 62h12v12h-12zM126 62h12v12h-12zM98 98h12v12H98zM122 98h12v12h-12zM146 98h12v12h-12zM170 98h12v12h-12zM194 98h12v12h-12zM218 98h12v12h-12zM98 122h12v12H98zM134 122h12v12h-12zM170 122h12v12h-12zM206 122h12v12h-12zM98 146h12v12H98zM122 146h12v12h-12zM158 146h12v12h-12zM194 146h12v12h-12zM98 170h12v12H98zM122 170h12v12h-12zM158 170h12v12h-12zM194 170h12v12h-12zM98 194h12v12H98zM122 194h12v12h-12zM146 194h12v12h-12zM182 194h12v12h-12zM218 194h12v12h-12zM98 218h12v12H98zM134 218h12v12h-12zM170 218h12v12h-12zM206 218h12v12h-12zM98 242h12v12H98zM122 242h12v12h-12zM158 242h12v12h-12zM194 242h12v12h-12zM218 242h12v12h-12z" />
                                            </g>
                                            <rect x="28" y="112" width="204" height="54" rx="6" fill="white"
                                                stroke="#9A3D32" stroke-width="2" />
                                            <text x="130" y="135" text-anchor="middle" fill="#9A3D32"
                                                font-family="Arial,sans-serif" font-size="15"
                                                font-weight="700">DEMO</text>
                                            <text x="130" y="153" text-anchor="middle" fill="#9A3D32"
                                                font-family="Arial,sans-serif" font-size="10">BUKAN QR PEMBAYARAN</text>
                                        </svg>
                                    </div>
                                    <button type="button"
                                        class="mt-4 inline-flex h-11 w-full max-w-[280px] items-center justify-center rounded border border-[#121214] bg-white px-4 font-['Geist'] text-sm font-semibold text-[#121214] transition hover:bg-[#EDE8DF]"
                                        @click="downloadDemoQr">
                                        Unduh QR demo
                                    </button>
                                </template>

                                <template v-else>
                                    <h3 class="font-['Geist'] text-sm font-semibold text-[#121214]">
                                        Virtual Account demo
                                    </h3>
                                    <p class="mt-2 font-['Geist'] text-xs leading-relaxed text-[#9A3D32]">
                                        Kode contoh, bukan nomor pembayaran yang valid.
                                    </p>
                                    <div
                                        class="mt-6 flex w-full max-w-[280px] items-center gap-2 rounded border border-[#E2E2E4] bg-white p-2">
                                        <code
                                            class="min-w-0 flex-1 break-all px-2 text-left font-mono text-sm font-semibold text-[#121214]">
                                            {{ demoVirtualAccount }}
                                        </code>
                                        <button type="button"
                                            class="h-10 shrink-0 rounded bg-[#121214] px-3 font-['Geist'] text-xs font-semibold text-white transition hover:bg-[#343438]"
                                            @click="copyDemoVirtualAccount">
                                            {{ copied ? 'Tersalin' : 'Salin kode demo' }}
                                        </button>
                                    </div>
                                    <p v-if="copyError" role="alert" class="mt-3 font-['Geist'] text-xs text-[#9A3D32]">
                                        {{ copyError }}
                                    </p>
                                    <p class="mt-5 max-w-[280px] font-['Geist'] text-xs leading-relaxed text-[#68686C]">
                                        Kode ini hanya untuk menguji tampilan tombol salin. Jangan gunakan sebagai
                                        tujuan transfer.
                                    </p>
                                </template>
                            </aside>
                            -->
                        </div>

                        <div class="mt-7 flex justify-end border-t border-[#E2E2E4] pt-5">
                            <button type="button"
                                class="inline-flex h-11 items-center justify-center rounded border border-[#E2E2E4] bg-white px-5 font-['Geist'] text-sm font-semibold text-[#121214] transition hover:bg-[#F6F6F5]"
                                @click="requestClosePaymentModal">
                                Tutup popup
                            </button>
                        </div>
                    </section>
                </div>
            </Transition>
        </Teleport>

        <Teleport to="body">
            <div v-if="showCloseConfirmation"
                class="fixed inset-0 z-[110] flex items-center justify-center bg-[rgba(18,18,20,0.65)] p-4"
                @click.self="showCloseConfirmation = false">
                <section class="w-full max-w-md rounded-lg border border-[#E2E2E4] bg-white p-6 shadow-2xl sm:p-8"
                    role="alertdialog" aria-modal="true" aria-labelledby="close-confirmation-title">
                    <h2 id="close-confirmation-title"
                        class="font-['Crimson_Pro'] text-[28px] font-semibold leading-tight text-[#121214]">
                        Tutup detail pembayaran?
                    </h2>
                    <p class="mt-3 font-['Geist'] text-sm leading-relaxed text-[#68686C]">
                        Detail ditutup, tetapi pesanan tetap menunggu pembayaran dan persetujuan admin.
                    </p>
                    <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button type="button"
                            class="inline-flex h-11 items-center justify-center rounded border border-[#E2E2E4] px-4 font-['Geist'] text-sm font-semibold text-[#121214] hover:bg-[#F6F6F5]"
                            @click="showCloseConfirmation = false">
                            Lanjut melihat
                        </button>
                        <button type="button"
                            class="inline-flex h-11 items-center justify-center rounded bg-[#121214] px-4 font-['Geist'] text-sm font-semibold text-white hover:bg-[#343438]"
                            @click="confirmClosePaymentModal">
                            Ya, tutup popup
                        </button>
                    </div>
                </section>
            </div>
        </Teleport>

        <Teleport to="body">
            <div v-if="showExpiredModal"
                class="fixed inset-0 z-[120] flex items-center justify-center bg-[rgba(18,18,20,0.65)] p-4">
                <section class="w-full max-w-md rounded-lg border border-[#E2E2E4] bg-white p-6 shadow-2xl sm:p-8"
                    role="alertdialog" aria-modal="true" aria-labelledby="expired-order-title">
                    <h2 id="expired-order-title"
                        class="font-['Crimson_Pro'] text-[28px] font-semibold leading-tight text-[#121214]">
                        Waktu pembayaran telah habis
                    </h2>
                    <p class="mt-3 font-['Geist'] text-sm leading-relaxed text-[#68686C]">
                        Pesanan ini sudah tidak tersedia. Katalog Anda tetap tersimpan dan Anda akan diarahkan kembali
                        ke keranjang.
                    </p>
                    <div class="mt-6 flex justify-end">
                        <button type="button"
                            class="inline-flex h-11 items-center justify-center rounded bg-[#121214] px-4 font-['Geist'] text-sm font-semibold text-white hover:bg-[#343438]"
                            @click="leaveExpiredOrder">
                            Kembali ke keranjang
                        </button>
                    </div>
                </section>
            </div>
        </Teleport>
    </AppLayout>
</template>

<script>
import AppLayout from '@/components/layout/applayout.vue';
import PaymentStatus from '@/views/components/PaymentStatus.vue';
import { useCartStore } from '@/core/cart/cartStore';
import { useAuthStore } from '@/core/auth/authStores';
import { useCollectionStore } from '@/core/collection/collectionStore';
import ApiOrder from '@/core/api/order/order.api';
import ApiPayment from '@/core/api/payment/payment.api';
import { usePaymentPreviewStore } from '@/core/payment/paymentPreview';
import { loadMidtransSnap } from '@/core/payment/midtransSnap';

const objectIdPattern = /^[a-f\d]{24}$/i;

function isBackendOrder(value) {
    return value &&
        typeof value === 'object' &&
        typeof value.id === 'string' &&
        objectIdPattern.test(value.id) &&
        value.payment &&
        typeof value.payment.id === 'string' &&
        objectIdPattern.test(value.payment.id);
}

function orderItems(order) {
    if (!Array.isArray(order.items)) return [];
    return order.items.map((item, index) => {
        const font = item.font && typeof item.font === 'object' ? item.font : null;
        const fontId = item.font_id && typeof item.font_id === 'object'
            ? item.font_id.id ?? item.font_id._id
            : item.font_id;
        return {
            id: String(fontId ?? font?.id ?? item.id ?? index),
            name: item.font_name ?? font?.name ?? item.name ?? 'Font',
            price: Number(item.price ?? font?.price) || 0,
            license: item.license ?? '',
        };
    });
}

export default {
    name: 'PaymentConfirmation',
    components: { AppLayout, PaymentStatus },
    data() {
        return {
            paymentPreviewStore: usePaymentPreviewStore(),
            cartStore: useCartStore(),
            authStore: useAuthStore(),
            collectionStore: useCollectionStore(),
            transactionOrder: null,
            provider: 'admin',
            manualPaymentApproval: true,
            showPaymentModal: false,
            showCloseConfirmation: false,
            showExpiredModal: false,
            loadError: '',
            paymentPreparationError: '',
            paymentCheckout: null,
            paymentStatus: 'pending',
            isPreparingPayment: false,
            isCheckingOrder: false,
            copyError: '',
            paymentPreview: null,
            transactionDetails: null,
            paymentMethodTitle: 'Pembayaran',
            refreshTimer: null,
            purchasedOrderId: null,
        };
    },
    computed: {
        pendingOrder() {
            return this.paymentPreviewStore.pendingOrder;
        },
    },
    async mounted() {
        window.addEventListener('focus', this.refreshOrder);
        document.addEventListener('visibilitychange', this.onVisibilityChange);
        await this.loadOrder();
        this.refreshTimer = window.setInterval(() => void this.refreshOrder(), 15_000);
    },
    beforeUnmount() {
        window.removeEventListener('focus', this.refreshOrder);
        document.removeEventListener('visibilitychange', this.onVisibilityChange);
        if (this.refreshTimer) window.clearInterval(this.refreshTimer);
    },
    methods: {
        formatPrice(value) {
            return new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                maximumFractionDigits: 0,
            }).format(Number(value) || 0);
        },

        getOrderPreview(order) {
            const items = orderItems(order);
            return {
                paymentMethod: order.payment?.payment_method ?? 'midtrans',
                provider: order.payment_mode === 'gateway' ? 'midtrans' : 'admin',
                buyer: {
                    fullName: order.buyer?.name ?? '',
                    email: order.buyer?.email ?? '',
                    whatsapp: order.buyer?.whatsapp ?? '',
                    company: order.buyer?.company ?? '',
                },
                items,
                subtotal: Number(order.total) || items.reduce((sum, item) => sum + item.price, 0),
                serviceFee: 0,
                total: Number(order.total) || 0,
                createdAt: order.created_at,
            };
        },

        async loadOrder() {
            const requestedId = this.$route.query.orderId;
            const saved = this.paymentPreviewStore.pendingOrder;
            const orderId = typeof requestedId === 'string' ? requestedId : saved?.orderId;
            if (!orderId || !objectIdPattern.test(orderId)) {
                this.loadError = 'Pesanan tidak ditemukan. Silakan kembali ke checkout.';
                return;
            }
            try {
                const config = await ApiPayment.getConfig();
                if (!config || !['admin', 'midtrans'].includes(config.provider)) {
                    throw new TypeError('Invalid payment provider configuration.');
                }
                this.provider = config.provider;
                this.manualPaymentApproval = config.provider === 'admin';
                await this.fetchAndDisplayOrder(orderId);
                if (this.provider === 'midtrans' && this.paymentStatus === 'pending') {
                    await this.preparePayment();
                }
            } catch (error) {
                console.error('Gagal memuat pesanan dan pembayaran:', error);
                this.loadError =
                    error?.response?.data?.message ||
                    'Status pesanan tidak dapat dimuat. Silakan coba kembali.';
            }
        },

        async fetchAndDisplayOrder(orderId) {
            const order = await ApiOrder.getById(orderId);
            if (!isBackendOrder(order) || order.id !== orderId) {
                throw new TypeError('The order API returned an invalid order.');
            }
            if (!order.payment) throw new TypeError('The order has no payment record.');
            this.transactionOrder = order;
            this.paymentPreview = this.getOrderPreview(order);
            this.paymentPreviewStore.setPreview(this.paymentPreview);
            this.paymentMethodTitle = ({
                bank_transfer: 'Transfer bank',
                credit_card: 'Kartu kredit',
                e_wallet: 'E-wallet',
                qris: 'QRIS',
                midtrans: 'Midtrans Snap',
            })[order.payment.payment_method] ?? 'Pembayaran';
            const verifiedSuccess =
                order.status === 'success' &&
                order.payment.gateway_status === 'success';
            const isExpired =
                order.status === 'expired' ||
                order.payment.gateway_status === 'expired';
            const isFailed =
                order.status === 'failed' ||
                ['failed', 'rejected'].includes(order.payment.gateway_status);
            this.paymentStatus = verifiedSuccess
                ? 'success'
                : isExpired
                    ? 'expired'
                    : isFailed
                        ? 'failed'
                        : 'pending';
            this.transactionDetails = {
                id: order.id,
                createdAt: order.created_at,
                items: orderItems(order),
                total: Number(order.total) || 0,
            };
            const ids = orderItems(order).map((item) => item.id)
                .filter((id) => objectIdPattern.test(id));
            this.paymentPreviewStore.setPendingOrder({
                orderId: order.id,
                paymentId: order.payment.id,
                expiredAt: order.expired_at,
                paymentMethod: order.payment.payment_method,
                fontIds: ids,
                serverTimeOffsetMs: 0,
            });

            if (verifiedSuccess) {
                await this.handleVerifiedSuccess(order.id, ids);
                return;
            }
            if (
                order.status === 'success' ||
                order.payment.gateway_status === 'success'
            ) {
                this.paymentPreparationError =
                    'Status order dan pembayaran belum sinkron. Font belum dipindahkan ke koleksi.';
            }
            if (order.status === 'expired' || order.payment.gateway_status === 'expired') {
                this.showExpiredModal = true;
                this.showPaymentModal = false;
                return;
            }
            if (order.status === 'failed' || order.payment.gateway_status === 'failed') {
                this.paymentPreparationError = 'Pembayaran gagal atau ditolak. Silakan mulai checkout kembali.';
                this.showPaymentModal = false;
                return;
            }
            this.showPaymentModal = this.provider === 'admin';
        },

        async refreshOrder() {
            if (this.isCheckingOrder || !this.transactionOrder) return;
            this.isCheckingOrder = true;
            this.paymentPreparationError = '';
            try {
                if (this.provider === 'midtrans') {
                    await ApiPayment.syncStatus(this.transactionOrder.id);
                }
                await this.fetchAndDisplayOrder(this.transactionOrder.id);
            } catch (error) {
                console.error('Gagal menyinkronkan pembayaran:', error);
                this.paymentPreparationError =
                    error?.response?.data?.message ||
                    'Status pembayaran belum dapat diperbarui. Silakan coba kembali.';
            } finally {
                this.isCheckingOrder = false;
            }
        },

        async preparePayment() {
            if (!this.transactionOrder || this.isPreparingPayment) return;
            this.isPreparingPayment = true;
            this.paymentPreparationError = '';
            try {
                this.paymentCheckout = await ApiPayment.createCheckout(
                    this.transactionOrder.id,
                    this.transactionOrder.payment.payment_method,
                );
                const config = await ApiPayment.getConfig();
                if (config.provider === 'midtrans') {
                    await loadMidtransSnap(config.client_key, config.is_production);
                }
            } catch (error) {
                console.error('Gagal menyiapkan pembayaran:', error);
                this.paymentPreparationError =
                    error?.response?.data?.message ||
                    'Pembayaran belum dapat disiapkan. Silakan coba kembali.';
            } finally {
                this.isPreparingPayment = false;
            }
        },

        payWithMidtrans() {
            if (!this.paymentCheckout?.snap_token || !window.snap?.pay) return;
            window.snap.pay(this.paymentCheckout.snap_token, {
                onSuccess: () => void this.refreshOrder(),
                onPending: () => void this.refreshOrder(),
                onError: (error) => {
                    console.error('Midtrans Snap melaporkan pembayaran gagal:', error);
                    void this.refreshOrder();
                },
                onClose: () => void this.refreshOrder(),
            });
        },

        async resumePayment() {
            if (!this.paymentCheckout) {
                await this.preparePayment();
            }
            this.payWithMidtrans();
        },

        async handleVerifiedSuccess(orderId, fontIds) {
            if (this.purchasedOrderId === orderId) return;
            this.purchasedOrderId = orderId;
            this.paymentStatus = 'success';
            this.showPaymentModal = false;
            this.showCloseConfirmation = false;
            this.cartStore.removePurchasedFonts(fontIds);
            try {
                if (this.authStore.currentUser?.id) {
                    await this.collectionStore.loadForAccount(this.authStore.currentUser.id);
                } else {
                    await this.collectionStore.reload();
                }
            } catch (error) {
                console.error('Koleksi belum dapat diperbarui setelah pembayaran:', error);
                this.loadError = 'Pembayaran terverifikasi; muat ulang Koleksi Saya untuk memperbarui daftar font.';
            }
            this.paymentPreviewStore.clearPendingOrder();
        },

        onVisibilityChange() {
            if (document.visibilityState === 'visible') void this.refreshOrder();
        },

        requestClosePaymentModal() {
            this.showCloseConfirmation = true;
        },

        confirmClosePaymentModal() {
            this.showCloseConfirmation = false;
            this.showPaymentModal = false;
        },

        leaveExpiredOrder() {
            this.showExpiredModal = false;
            void this.$router.push({ name: 'cart' });
        },

        downloadDemoQr() {
            this.copyError = 'QR demo tidak dapat digunakan untuk membayar.';
        },

        async copyDemoVirtualAccount() {
            this.copyError = 'Nomor rekening demo tidak dapat digunakan untuk membayar.';
        },
    },
};
</script>
