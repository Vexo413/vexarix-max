<template>
    <div>
        <h1>Reset password</h1>

        <form @submit.prevent="onSubmit">
            <label>
                Email
                <input type="email" v-model="email" required />
            </label>
            <br />

            <label>
                (Optional) Redirect after reset
                <input
                    type="url"
                    v-model="redirectTo"
                    placeholder="https://example.com/update-password"
                />
            </label>
            <br />

            <button type="submit" :disabled="loading">Send reset email</button>
        </form>

        <p v-if="message">{{ message }}</p>
        <p>Back to <NuxtLink to="/login">login</NuxtLink></p>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRuntimeConfig } from "#imports";

const email = ref("");
const redirectTo = ref("");
const message = ref(null);
const loading = ref(false);

const config = useRuntimeConfig();
// NOTE: per your instruction this page uses `public.supabaseKey` (not the anon key)
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey;
supabase = createClient(supabaseUrl, supabaseKey);

async function onSubmit() {
    if (!email.value) {
        message.value = "Please enter your email address.";
        return;
    }

    if (!supabase) {
        if (!message.value)
            message.value =
                "Authentication not ready. Please try again shortly.";
        return;
    }

    loading.value = true;
    message.value = null;

    try {
        // Supabase v2: send a password reset email
        // Optionally pass redirectTo if provided
        const opts = {
            redirectTo: `${window.location.origin}/update-password`,
        };

        const response = await supabase.auth.resetPasswordForEmail(
            email.value,
            opts,
        );

        loading.value = false;

        if (response.error) {
            message.value =
                response.error.message ?? "Failed to send reset email.";
            return;
        }

        // Supabase typically returns an object indicating email was sent (data may be null)
        message.value = "Password reset email sent. Check your inbox.";
    } catch (err) {
        loading.value = false;
        console.error("Reset password error:", err);
        message.value = String(
            err?.message ?? err ?? "An unknown error occurred",
        );
    }
}
</script>
