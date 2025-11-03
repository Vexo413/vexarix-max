<script setup lang="ts">
import { createClient } from "@supabase/supabase-js";
import { useRuntimeConfig } from "#imports";
import { onMounted, Ref } from "vue";

const config = useRuntimeConfig();
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey ?? "";

let supabase = createClient(supabaseUrl, supabaseKey);

// get session safely
const sessionResponse = await supabase.auth.getSession();
const session = sessionResponse?.data?.session ?? null;

export type Solve = {
    id: string;
    user_id: string;
    session_id: string;
    cube: number;
    scramble: string;
    time: number;
    penalty: number;
    created_at: string;
};

const solves = defineModel<Solve[]>();

const solvesResponse = await supabase
    .from("solves")
    .select("*")
    .eq("user_id", session?.user.id);
solves.value = solvesResponse.data;

function formatTime(ms: number): string {
    const total = Math.max(0, Math.floor(ms));
    const hours = Math.floor(total / 3_600_000);
    const minutes = Math.floor((total % 3_600_000) / 60_000);
    const seconds = Math.floor((total % 60_000) / 1000);
    const milliseconds = total % 1000;

    const pad = (n: number, len = 2) => n.toString().padStart(len, "0");
    const padMs = (n: number) => n.toString().padStart(3, "0");

    if (hours > 0) {
        return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${padMs(milliseconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}.${padMs(milliseconds)}`;
}

async function deleteSolve(id: number) {
    await supabase.from("solves").delete().eq("id", id);
    await updateSolves();
}

async function updatePenalty(id: number) {
    await supabase
        .from("solves")
        .update({ penalty: solves[id].penalty })
        .eq("id", id);
    await updateSolves();
}

async function updateSolves() {
    const solvesResponse = await supabase
        .from("solves")
        .select("*")
        .eq("user_id", session?.user.id);
    solves.value = solvesResponse.data;
}
</script>
<template>
    <div class="solves-widget" aria-label="solves">
        <h3 class="widget-title">Solves</h3>
        <ul class="solves-list">
            <li
                v-for="(solve, i) in (solves || []).slice().reverse()"
                :key="solve.id"
                class="solve-item"
            >
                <span class="solve-rank">
                    {{ solves?.length ? solves.length - i : 0 }}.
                </span>
                <span class="solve-time">{{ formatTime(solve.time) }}</span>
                <div>
                    <select
                        v-model="solve.penalty"
                        @change="updatePenalty(solve.id)"
                    >
                        <option value="0">None</option>
                        <option value="2">+2</option>
                        <option value="5">DNF</option>
                    </select>
                    <button class="delete-btn" @click="deleteSolve(solve.id)">
                        ✕
                    </button>
                </div>
            </li>
        </ul>
    </div>
</template>

<style scoped>
.widget-title {
    margin: 0 0 6px 0;
    font-size: 14px;
    color: var(--secondary-foreground);
}

.solves-list {
    list-style: none;
    margin: 0;
    padding: 0;
    overflow: auto;
    max-height: 140px;
}

.solve-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 6px 8px;
    border-radius: 6px;
    transition: background 120ms ease;
    font-family:
        ui-sans-serif, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial;
    font-size: 14px;
}

.solve-item:hover {
    color: var(--foreground);
}

.solve-item + .solve-item {
    margin-top: 6px;
}

.delete-btn:hover {
    color: var(--foreground);
}

.solve-rank {
    color: var(--accent);
    margin-right: 8px;
    min-width: 36px;
}

.solve-time {
    flex: 1 1 auto;
    color: var(--secondary-foreground);
    text-align: left;
    padding-left: 8px;
}

/* Delete button */
.delete-btn {
    background: transparent;
    border: none;
    color: var(--secondary-foreground);
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    transition:
        background 150ms ease,
        transform 80ms ease;
}
.delete-btn:active {
    transform: translateY(1px);
}
</style>
