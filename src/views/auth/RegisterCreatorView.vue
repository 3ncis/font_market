<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { useRouter } from "vue-router";
import CreatorRegistrationApi from "@/core/api/creatorRegistration.api";
import { getUserFacingApiError } from "@/core/utils/userFacingApiError";
import { useAuthStore } from "@/core/auth/authStores";

const router = useRouter();
const authStore = useAuthStore();
const displayName = ref("");
const website = ref("");
const instagram = ref("");
const bio = ref("");
const validationMessage = ref("");
const isSubmitting = ref(false);
const isRegistered = ref(false);
let redirectTimer: ReturnType<typeof setTimeout> | undefined;

function validateForm() {
    const normalizedName = displayName.value.trim();
    const normalizedWebsite = website.value.trim();
    if (normalizedName.length < 2 || normalizedName.length > 150) {
        validationMessage.value = "Display name harus berisi 2 sampai 150 karakter.";
        return false;
    }

    if (normalizedWebsite && !/^https?:\/\/\S+$/i.test(normalizedWebsite)) {
        validationMessage.value = "Website harus menggunakan URL HTTP atau HTTPS yang valid.";
        return false;
    }

    if (normalizedWebsite.length > 2048 || instagram.value.trim().length > 100 || bio.value.trim().length > 2000) {
        validationMessage.value = "Panjang salah satu isian melebihi batas.";
        return false;
    }

    validationMessage.value = "";
    return true;
}

async function submitRegistration() {
    if (isSubmitting.value || !validateForm()) return;

    isSubmitting.value = true;
    try {
        await CreatorRegistrationApi.register({
            display_name: displayName.value.trim(),
            website: website.value.trim(),
            instagram: instagram.value.trim(),
            bio: bio.value.trim(),
        });
        await authStore.loadCurrentUser();
        isRegistered.value = true;
        redirectTimer = setTimeout(
            () => void router.replace({ name: "creator-fonts" }),
            1500,
        );
    } catch (error) {
        validationMessage.value = getUserFacingApiError(
            error,
            "Pendaftaran gagal. Periksa koneksi lalu coba lagi.",
        );
    } finally {
        isSubmitting.value = false;
    }
}

onBeforeUnmount(() => {
    if (redirectTimer) clearTimeout(redirectTimer);
});
</script>

<template>
    <main class="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-10">
        <section class="w-full max-w-xl rounded-xl border border-[#E2E2E4] bg-white p-6 shadow-sm sm:p-8">
            <RouterLink
                :to="{ name: 'home' }"
                class="text-sm font-semibold text-[#121214]"
            >
                AksaraNusa
            </RouterLink>

            <div class="mt-8">
                <p class="font-mono text-xs tracking-[0.16em] text-[#68686C]">
                    PENDAFTARAN TOKO DESIGNER
                </p>
                <h1 class="mt-2 font-['Crimson_Pro'] text-3xl font-semibold text-[#121214]">
                    Lengkapi profil toko Anda
                </h1>
                <p class="mt-2 text-sm leading-6 text-[#68686C]">
                    Lengkapi informasi toko untuk mengaktifkan profil designer pada akun Anda.
                </p>
            </div>

            <div
                v-if="isRegistered"
                class="mt-7 rounded border border-[#B8D9C1] bg-[#F4FAF5] p-4"
                role="status"
                aria-live="polite"
            >
                <p class="text-sm leading-6 text-[#28633B]">
                    Profil designer berhasil dibuat. Anda akan diarahkan ke halaman karya.
                </p>
            </div>

            <form
                v-else-if="!isRegistered"
                class="mt-7 flex flex-col gap-5"
                novalidate
                @submit.prevent="submitRegistration"
            >
                <label class="flex flex-col gap-2 text-sm font-medium text-[#121214]">
                    Display name
                    <input
                        v-model="displayName"
                        type="text"
                        name="display_name"
                        autocomplete="organization"
                        required
                        minlength="2"
                        maxlength="150"
                        :disabled="isSubmitting"
                        class="h-11 rounded border border-[#D1C9B8] px-3 text-sm outline-none transition focus:border-[#121214] disabled:bg-[#F6F6F5]"
                        placeholder="Nama yang ditampilkan sebagai toko"
                    />
                </label>

                <label class="flex flex-col gap-2 text-sm font-medium text-[#121214]">
                    Website (opsional)
                    <input
                        v-model="website"
                        type="url"
                        name="website"
                        maxlength="2048"
                        :disabled="isSubmitting"
                        class="h-11 rounded border border-[#D1C9B8] px-3 text-sm outline-none transition focus:border-[#121214] disabled:bg-[#F6F6F5]"
                        placeholder="https://contoh.com"
                    />
                </label>

                <label class="flex flex-col gap-2 text-sm font-medium text-[#121214]">
                    Instagram (opsional)
                    <input
                        v-model="instagram"
                        type="text"
                        name="instagram"
                        maxlength="100"
                        :disabled="isSubmitting"
                        class="h-11 rounded border border-[#D1C9B8] px-3 text-sm outline-none transition focus:border-[#121214] disabled:bg-[#F6F6F5]"
                        placeholder="@namatoko atau tautan profil"
                    />
                </label>

                <label class="flex flex-col gap-2 text-sm font-medium text-[#121214]">
                    Deskripsi toko (opsional)
                    <textarea
                        v-model="bio"
                        name="bio"
                        rows="4"
                        maxlength="2000"
                        :disabled="isSubmitting"
                        class="resize-y rounded border border-[#D1C9B8] px-3 py-2 text-sm outline-none transition focus:border-[#121214] disabled:bg-[#F6F6F5]"
                        placeholder="Ceritakan singkat tentang studio atau karya Anda"
                    />
                </label>

                <p
                    v-if="validationMessage"
                    role="alert"
                    class="rounded border border-[#D9A49D] bg-[#FFF8F6] px-3 py-2 text-sm text-[#9A3D32]"
                >
                    {{ validationMessage }}
                </p>

                <button
                    type="submit"
                    :disabled="isSubmitting"
                    class="inline-flex h-11 items-center justify-center gap-2 rounded bg-[#121214] px-4 text-sm font-medium text-white transition hover:bg-[#343438] disabled:cursor-wait disabled:opacity-60"
                >
                    <span
                        v-if="isSubmitting"
                        class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                        aria-hidden="true"
                    />
                    {{ isSubmitting ? "Memproses..." : "Simpan profil toko" }}
                </button>
            </form>

            <AdminToast
                :show="isRegistered"
                message="Pendaftaran berhasil. Mengarahkan ke login..."
            />
        </section>
    </main>
</template>
