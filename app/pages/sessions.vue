<script setup lang="ts">
import { ref } from "vue";
import { createClient } from "@supabase/supabase-js";
import { useRouter, useRuntimeConfig } from "#imports";

const config = useRuntimeConfig();
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey ?? "";

let supabase = createClient(supabaseUrl, supabaseKey);

// get session safely
const sessionResponse = await supabase.auth.getSession();
const session = sessionResponse?.data?.session ?? null;

const sessionsResponse = await supabase
    .from("sessions")
    .select("*")
    .eq("user_id", session?.user.id);
const sessions = ref(sessionsResponse.data);
</script>

<template>
    <div>
        <h1>Sessions</h1>
        <ol>
            <li v-for="session in sessions" :key="session.id">
                {{ session.id }}
            </li>
        </ol>
    </div>
</template>
