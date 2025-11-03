<template>
    <div>
        <h1>Set a new password</h1>

        <p v-if="info" style="color: var(--text-secondary)">{{ info }}</p>
        <p
            v-if="message"
            :style="{ color: messageError ? 'var(--error)' : 'var(--success)' }"
        >
            {{ message }}
        </p>

        <div v-if="loading">Initializing...</div>

        <form v-if="initialized" @submit.prevent="onSubmit">
            <label>
                New password
                <input type="password" v-model="password" required />
            </label>
            <br />

            <label>
                Confirm password
                <input type="password" v-model="confirmPassword" required />
            </label>
            <br />

            <div v-if="!hasSession && !hasToken">
                <!-- If neither a session nor a token was detected, allow pasting the token manually -->
                <label>
                    Recovery token (if you have it)
                    <input
                        type="text"
                        v-model="manualToken"
                        placeholder="paste token here (optional)"
                    />
                </label>
                <br />
                <p style="color: var(--text-secondary)">
                    If you were redirected here by Supabase, it normally appends
                    an access token in the URL fragment (e.g.
                    #access_token=...). If you only have a `token` query
                    parameter, Supabase"s verify flow may need to redirect you
                    with an access token — try using the reset link with
                    redirect_to set to this page so the client receives tokens.
                </p>
                <p style="color: var(--text-secondary)">
                    If you only have a `token` query param and no fragment
                    tokens, you may need a server-side flow (service role key)
                    to complete the password update securely.
                </p>
            </div>

            <button type="submit" :disabled="submitting">Set password</button>
        </form>

        <p style="margin-top: 1rem">
            Back to <NuxtLink to="/login">login</NuxtLink>
            &nbsp;|&nbsp;
            <NuxtLink to="/reset">request another reset</NuxtLink>
        </p>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRuntimeConfig, useRouter } from "#imports";

/*
  update-password.vue (runtime ESM Supabase import)

  This page loads the Supabase client at runtime (in the browser) using the
  ESM CDN build to avoid SSR / bundler issues such as "exports is not defined".
  The dynamic import is performed inside `onMounted` so it only runs client-side.
*/

const router = useRouter();
const config = useRuntimeConfig();
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey;

const password = ref("");
const confirmPassword = ref("");
const manualToken = ref("");

const message = ref("");
const messageError = ref(false);
const info = ref("");
const loading = ref(true);
const submitting = ref(false);
const initialized = ref(false);

// state about tokens/session
let supabase = null;
let accessToken = null;
let refreshToken = null;
let hasSession = false;
let hasToken = false;

function parseHashFragment(hash) {
    if (!hash) return {};
    const trimmed = hash.startsWith("#") ? hash.slice(1) : hash;
    const params = new URLSearchParams(trimmed);
    const out = {};
    for (const [k, v] of params.entries()) out[k] = v;
    return out;
}

function parseQueryToken() {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (t) return t;
    return null;
}

onMounted(async () => {
    try {
        if (!supabaseUrl) {
            info.value =
                "Supabase URL is not configured. Please set public.supabaseUrl.";
            loading.value = false;
            initialized.value = true;
            return;
        }

        // Parse fragment/query for tokens
        const frag = parseHashFragment(window.location.hash);
        accessToken = frag.access_token ?? null;
        refreshToken = frag.refresh_token ?? null;

        // If an access token is present in the fragment, this is the usual flow
        if (accessToken) {
            hasToken = true;
        }

        supabase = createClient(supabaseUrl, supabaseKey);

        if (accessToken) {
            const res = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken ?? undefined,
            });

            if (res?.error) {
                console.error(
                    "Failed to set session from fragment tokens:",
                    res.error,
                );
                info.value =
                    "Failed to initialize session from URL tokens. See console for details.";
            } else {
                hasSession = true;
                info.value =
                    "Session initialized from URL. You can set a new password.";
            }
        }

        initialized.value = true;
    } catch (err) {
        console.error("Error initializing Supabase client:", err);
        info.value =
            "Failed to initialize authentication client. See console for details.";
        initialized.value = true;
    } finally {
        loading.value = false;
    }
});

async function onSubmit() {
    message.value = "";
    messageError.value = false;

    if (!password.value || !confirmPassword.value) {
        messageError.value = true;
        message.value = "Please enter and confirm your new password.";
        return;
    }
    if (password.value !== confirmPassword.value) {
        messageError.value = true;
        message.value = "Passwords do not match.";
        return;
    }

    if (!supabase) {
        messageError.value = true;
        message.value = "Authentication client not initialized.";
        return;
    }

    submitting.value = true;

    try {
        // If we have a client-side session (typical flow), call updateUser to set password
        if (hasSession && supabase) {
            const result = await supabase.auth.updateUser({
                password: password.value,
            });
            // Supabase v2 typically returns { data, error }
            if (result?.error) {
                throw result.error;
            }
            messageError.value = false;
            message.value =
                "Password updated successfully. You can now log in with your new password.";
            // Optionally redirect to login after a short delay
            setTimeout(() => router.push("/login"), 1500);
            return;
        }

        // If no session but the user pasted a manual token: we cannot securely
        // exchange a single token -> session on the client in all cases.
        // The recommended secure approach is to ensure the reset email"s redirect
        // includes the fragment tokens, or to perform a server-side flow using
        // a service role key to verify the token and update the password.
        if (manualToken.value) {
            messageError.value = true;
            message.value =
                "Manual token provided — this client does not support exchanging a query token for a session. " +
                "Please use a reset link that provides fragment tokens or implement a server-side flow to complete the password update.";
            return;
        }

        // If there"s a query token in the URL but no fragment tokens, explain the limitation
        const qToken = parseQueryToken();
        if (qToken) {
            messageError.value = true;
            message.value =
                "Password recovery token present in the URL query but no client session was established. " +
                "Please ensure the reset email's redirect_to points to this page so Supabase includes fragment tokens, or use a server-side flow.";
            return;
        }

        // No session and no token -> cannot proceed
        messageError.value = true;
        message.value =
            "No authenticated session available. Please use the reset link sent to your email (that includes access tokens), or request another reset.";
    } catch (err) {
        console.error("Error updating password:", err);
        messageError.value = true;
        message.value = err?.message ?? String(err);
    } finally {
        submitting.value = false;
    }
}
</script>
