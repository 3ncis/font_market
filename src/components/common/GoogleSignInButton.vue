<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useAuthStore } from "@/core/auth/authStores";
import { readErrorResponse } from "@/core/utils/apiResponse";

const emit = defineEmits<{
    success: [];
}>();

const authStore = useAuthStore();
const googleButton = ref<HTMLElement | null>(null);
const isSubmitting = ref(false);
const errorMessage = ref("");
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

let googleIdentityServicesPromise: Promise<void> | null = null;

function loadGoogleIdentityServices(): Promise<void> {
    if (window.google?.accounts.id) {
        return Promise.resolve();
    }

    if (!googleIdentityServicesPromise) {
        googleIdentityServicesPromise = new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://accounts.google.com/gsi/client";
            script.async = true;
            script.defer = true;
            script.onload = () => {
                if (window.google?.accounts.id) {
                    resolve();
                } else {
                    reject(new Error("Google Identity Services gagal dimuat."));
                }
            };
            script.onerror = () => reject(new Error("Google Identity Services gagal dimuat."));
            document.head.append(script);
        }).catch((error: unknown) => {
            googleIdentityServicesPromise = null;
            throw error;
        });
    }

    return googleIdentityServicesPromise;
}

async function submitGoogleCredential(credential: string) {
    if (isSubmitting.value) return;

    isSubmitting.value = true;
    errorMessage.value = "";

    try {
        await authStore.loginWithGoogle(credential);
        emit("success");
    } catch (error) {
        errorMessage.value = readErrorResponse(
            error,
            "Login dengan Google gagal. Silakan coba lagi.",
        );
    } finally {
        isSubmitting.value = false;
    }
}

onMounted(async () => {
    if (!googleClientId) {
        errorMessage.value = "Google sign-in belum dikonfigurasi.";
        return;
    }

    try {
        await loadGoogleIdentityServices();
        if (!googleButton.value || !window.google?.accounts.id) return;

        window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: (response) => {
                if (!response.credential?.trim()) {
                    errorMessage.value = "Google tidak mengembalikan token login yang valid.";
                    return;
                }
                void submitGoogleCredential(response.credential);
            },
        });
        window.google.accounts.id.renderButton(googleButton.value, {
            theme: "outline",
            size: "large",
            text: "continue_with",
            width: googleButton.value.clientWidth,
        });
    } catch (error) {
        errorMessage.value = readErrorResponse(
            error,
            "Tidak dapat memuat layanan login Google.",
        );
    }
});
</script>

<template>
    <div>
        <div ref="googleButton" class="flex min-h-11 justify-center"></div>
        <p
            v-if="isSubmitting"
            class="mt-2 text-center font-['Geist'] text-xs text-[#68686C]"
            role="status"
        >
            Memproses login Google...
        </p>
        <p
            v-if="errorMessage"
            class="mt-2 text-center font-['Geist'] text-xs text-[#9A3D32]"
            role="alert"
        >
            {{ errorMessage }}
        </p>
    </div>
</template>
