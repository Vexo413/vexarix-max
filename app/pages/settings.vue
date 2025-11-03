<template>
    <form @submit.prevent="onSubmit">
        Timer size<input
            type="range"
            min="30"
            max="175"
            step="0.01"
            v-model="timerSize"
        />
        Scramble size
        <input
            type="range"
            min="10"
            max="75"
            step="0.01"
            v-model="scrambleSize"
        />
        Theme
        <select v-model="selectedTheme">
            <option
                v-for="theme in themes"
                :key="theme.name"
                :value="theme.name"
            >
                {{ theme.name }}
            </option>
        </select>
        <input type="submit" value="Save" />
    </form>
</template>
<script setup>
import { ref, inject } from "vue";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "vue-router";
import { themes } from "~/composables/themes";

const router = useRouter();
const config = useRuntimeConfig();
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey ?? "";
let supabase = createClient(supabaseUrl, supabaseKey);

// get session safely
const session_response = await supabase.auth.getSession();
const session = session_response?.data?.session ?? null;

if (!session) {
    console.log("No user");
    router.push("/home");
} else {
    // only access user if session exists
    if (session.user) {
        console.log(session.user);
    } else {
        console.log("Session present but no user object");
        router.push("/home");
    }
}

let profile_response = await supabase
    .from("profiles")
    .select("*")
    // guard against missing user id
    .eq("id", session?.user?.id);

const timerSize = ref(profile_response.data?.[0]?.settings?.timerSize ?? "");
const scrambleSize = ref(
    profile_response.data?.[0]?.settings?.scrambleSize ?? "",
);
const selectedTheme = ref(
    profile_response.data?.[0]?.settings?.theme ?? "Default",
);

const onSubmit = async () => {
    try {
        const { data, error } = await supabase
            .from("profiles")
            .update({
                settings: {
                    timerSize: timerSize.value,
                    scrambleSize: scrambleSize.value,
                    theme: selectedTheme.value,
                },
            })
            .eq("id", session?.user?.id)
            .select();

        if (error) {
            throw error;
        } else {
            console.log("User updated successfully");
        }
    } catch (error) {
        console.error(error);
    }
};
</script>
