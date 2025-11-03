<template>
    <form @submit.prevent="onSubmit">
        <label>Username</label>
        <input type="text" v-model="username" placeholder="Username" />
        <label>Avatar</label>
        <input type="file" v-on:change="avatar" />
        <input type="submit" value="Save" />
    </form>
</template>
<script setup>
import { ref, inject } from "vue";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "vue-router";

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

const username = ref(profile_response.data?.[0]?.username ?? "");
const avatar = ref(profile_response.data?.[0]?.avatar_url ?? "");
supabase.auth.onAuthStateChange((event, session) => {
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
});

const onSubmit = async () => {
    try {
        const avatar_url = avatar?.value
            ? URL.createObjectURL(avatar.value)
            : null;

        const { data, error } = await supabase
            .from("profiles")
            .update({
                username: username.value,
                avatar_url: avatar?.value,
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
