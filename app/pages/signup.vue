<template>
    <div>
        <h1>Sign Up</h1>

        <form @submit.prevent="onSubmit">
            Email
            <input type="email" v-model="email" required />

            Username
            <input type="text" v-model="username" required />

            Password
            <input type="password" v-model="password" required />

            Confirm Password
            <input type="password" v-model="confirmPassword" required />

            <button type="submit" :disabled="loading">Create account</button>
        </form>

        <p v-if="message">{{ message }}</p>
        <p>Already have an account? <NuxtLink to="/login">Log in</NuxtLink></p>
    </div>
</template>

<script setup>
import { ref } from "vue";
import { createClient } from "@supabase/supabase-js";
import { useRuntimeConfig, useRouter } from "#imports";

const email = ref("");
const username = ref("");
const password = ref("");
const confirmPassword = ref("");
const message = ref(null);
const loading = ref(false);

const router = useRouter();

const config = useRuntimeConfig();
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey;
let supabase = createClient(supabaseUrl, supabaseKey);
const { data, error } = await supabase.auth.getSession();
if (data.session) {
    console.log("User is logged in already");
    router.push("/");
}

async function onSubmit() {
    if (password.value !== confirmPassword.value) {
        message.value = "Passwords do not match";
        return;
    }

    if (!supabase) {
        if (!message.value) {
            message.value =
                "Authentication not ready. Please try again shortly.";
        }
        return;
    }

    loading.value = true;
    message.value = null;

    try {
        // Supabase v2 API: auth.signUp
        const { data, error } = await supabase.auth.signUp({
            email: email.value,
            password: password.value,
            options: {
                data: {
                    username: username.value,
                },
            },
        });

        loading.value = false;

        if (error) {
            message.value = error?.message ?? "Sign up failed";
            return;
        }

        message.value = data?.user
            ? "Account created. Check your email for confirmation (if required)."
            : "Check your email for the confirmation link.";
        console.log(data);
    } catch (err) {
        loading.value = false;
        console.error("Sign up error:", err);
        message.value = String(
            err?.message ?? err ?? "An unknown error occurred",
        );
    }
}
</script>
