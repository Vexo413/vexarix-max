<template>
    <div>
        <h1>Login</h1>

        <form @submit.prevent="onSubmit">
            Email
            <input type="email" v-model="email" required />

            Password
            <input type="password" v-model="password" required />

            <input type="submit" value="Log in" :disabled="loading" />
        </form>

        <p v-if="message">{{ message }}</p>
        <p>
            Don"t have an account?
            <NuxtLink to="/signup">Sign up</NuxtLink>
        </p>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { createClient } from "@supabase/supabase-js";
import { useRouter, useRuntimeConfig } from "#imports";

const router = useRouter();
const email = ref("");
const password = ref("");
const message = ref(null);
const loading = ref(false);

// Runtime config keys (ensure these are set in nuxt.config or environment)
const config = useRuntimeConfig();
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey;
const supabase = createClient(supabaseUrl, supabaseKey);
const { data, error } = await supabase.auth.getSession();
if (data.session) {
    console.log("User is logged in already");
    router.push("/");
}

async function onSubmit() {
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
        const response = await supabase.auth.signInWithPassword({
            email: email.value,
            password: password.value,
        });

        loading.value = false;

        if (response.error) {
            message.value = response.error?.message ?? "Login failed";
            return;
        }

        router.push("/");
    } catch (err) {
        loading.value = false;
        console.error("Login error:", err);
        message.value = String(
            err?.message ?? err ?? "An unknown error occurred",
        );
    }
}
</script>
