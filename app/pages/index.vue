<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, computed } from "vue";
import { createClient } from "@supabase/supabase-js";
import { useRuntimeConfig, useRouter } from "#imports";

const authorized = ref(false);
const router = useRouter();
const config = useRuntimeConfig();
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey ?? "";
const cube = ref();

let supabase = createClient(supabaseUrl, supabaseKey);

const cubes = ref([
    { id: 1, name: "3x3x3" },
    { id: 2, name: "2x2x2" },
    { id: 3, name: "4x4x4" },
]);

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
authorized.value = true;

const solves_response = await supabase
    .from("solves")
    .select("*")
    .eq("user_id", session?.user.id);
const solves = ref(solves_response.data);
// Timer state
const timer_date = ref(Date.now());
const timer_running = ref(false);
const clicking_state = ref(0); // 0 = none, 1 = waiting, 2 = ready
const timer_config = {
    none: "var(--foreground)",
    waiting: "var(--accent)",
    ready: "var(--accent)",
};
const scramble = ref(generateScramble());
const timer_color = ref(timer_config.none);
const timer_value = ref(0); // measured time (ms or whatever unit you want)
const intervalId = ref<number | null>(null);
const timeoutId = ref<number | null>(null); // Added to store setTimeout ID

const settings = ref({
    timerSize: 90,
    scrambleSize: 20,
    theme: "Catppuccin Mocha",
});
const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session?.user.id)
    .single();
if (data) {
    console.log(data.settings);
    settings.value = data.settings;
}
supabase.auth.onAuthStateChange(async (event, session) => {
    const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session?.user.id)
        .single();
    if (data) {
        console.log(data.settings);
        settings.value = data.settings;
    } else {
        settings.value = {
            timerSize: 90,
            scrambleSize: 20,
            theme: "Catppuccin Mocha",
        };
    }
});
// Keep a reference to the supabase client (initialized only client-side)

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

const displayTime = computed(() => formatTime(timer_value.value));

/* Keyboard interaction logic (kept unchanged but registered only when authorized) */
async function handleKeyDown(event: KeyboardEvent) {
    if (timer_running.value) {
        switch (event.key) {
            case " ":
                clicking_state.value = 0;
                timer_running.value = false;
                timer_value.value = Date.now() - timer_date.value;
                scramble.value = generateScramble();
                let { data, error } = await supabase
                    .from("solves")
                    .insert({
                        session_id: "ed1dbe33-9c03-4fe9-b863-3bd7bf404941",
                        time: timer_value.value,
                        scramble: scramble.value,
                        cube: cube.value.id,
                        penalty: 0,
                    })
                    .select();
                updateSolves();
                break;
            case "Escape":
                timer_running.value = false;
                timer_value.value = 0;
                break;
        }
    } else if (clicking_state.value === 0) {
        if (event.key === " ") {
            clicking_state.value = 1;
            timeoutId.value = setTimeout(() => {
                if (clicking_state.value === 1) {
                    clicking_state.value = 2;
                }
            }, 1000);
        }
    }
}

async function handleKeyUp(event: KeyboardEvent) {
    if (event.key === " " && !timer_running.value) {
        switch (clicking_state.value) {
            case 0:
                break;
            case 1: // If released while waiting, clear timeout and reset
                if (timeoutId.value !== null) {
                    clearTimeout(timeoutId.value);
                    timeoutId.value = null;
                }
                clicking_state.value = 0;
                break;
            case 2:
                clicking_state.value = 0;
                timer_value.value = 0;
                timer_running.value = true;
                timer_date.value = Date.now();
                break;
        }
    }
}

// IMPORTANT: watch callback signature is (newValue, oldValue)
watch(clicking_state, (newState) => {
    switch (newState) {
        case 0:
            timer_color.value = timer_config.none;
            break;
        case 1:
            timer_color.value = timer_config.waiting;
            break;
        case 2:
            timer_color.value = timer_config.ready;
            break;
    }
});

function startTimerInterval() {
    // Use a separate interval id instead of clobbering `timer_value`.
    intervalId.value = window.setInterval(() => {
        if (timer_running.value) {
            timer_value.value = Date.now() - timer_date.value;
        }
    }, 10);
}

function stopTimerInterval() {
    if (intervalId.value != null) {
        clearInterval(intervalId.value);
        intervalId.value = null;
    }
}

async function deleteSolve(id: number) {
    await supabase.from("solves").delete().eq("id", id);
    await updateSolves();
}

async function updateSolves() {
    const solvesResponse = await supabase
        .from("solves")
        .select("*")
        .eq("user_id", session?.user.id);
    solves.value = solvesResponse.data;
}
function generateScramble(): string {
    const scramble: string[] = [];
    const moves = ["U", "D", "L", "R", "F", "B"] as const;
    const modifiers = ["", "'", "2"] as const;

    function axis(move: string): string | null {
        if (["U", "D"].includes(move)) return "y";
        if (["L", "R"].includes(move)) return "x";
        if (["F", "B"].includes(move)) return "z";
        return null;
    }

    // helper to pick a random item safely
    function randomChoice<T>(arr: readonly T[]): T {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    // initialize first move safely
    let lastMove: string = randomChoice(moves);
    let lastModifier: string = randomChoice(modifiers);
    scramble.push(lastMove + lastModifier);

    // generate remaining 19 moves
    for (let i = 1; i < 20; i++) {
        let move: string;
        do {
            move = randomChoice(moves);
        } while (axis(move) === axis(lastMove));

        const modifier = randomChoice(modifiers);
        scramble.push(move + modifier);
        lastMove = move;
    }

    return scramble.join(" ");
}

const navbarHeight = ref(0);

function updateNavbarHeight() {
    const nav = document.querySelector("header.nav") as HTMLElement | null;
    const h = nav ? Math.round(nav.getBoundingClientRect().height) : 0;
    navbarHeight.value = h;
    // expose as CSS variable as well for any pure-CSS fallbacks
    document.documentElement.style.setProperty("--navbar-height", `${h}px`);
}

onUnmounted(() => {
    // Remove listeners and clear interval on unmount
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);
    window.removeEventListener("resize", updateNavbarHeight);
    stopTimerInterval();
});

onMounted(async () => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    startTimerInterval();

    // Measure navbar height and keep it updated on window resize.
    // We use a single listener and update a reactive ref that the template binds to.
    updateNavbarHeight();
    window.addEventListener("resize", updateNavbarHeight);
});
</script>

<template>
    <div
        class="timer-background"
        :style="{ height: `calc(100vh - ${navbarHeight}px)` }"
    >
        <div>
            <select v-model="cube">
                <option v-for="cube in cubes" :key="cube.id" :value="cube.id">
                    {{ cube.name }}
                </option>
            </select>
        </div>
        <!-- Top: Scramble -->
        <div class="scramble-container">
            <span
                class="scramble"
                :style="{ fontSize: `${settings.scrambleSize}px` }"
                >{{ scramble }}</span
            >
        </div>

        <!-- Middle: Timer (centered) -->
        <main class="timer-container">
            <div class="timer-div">
                <span
                    class="timer"
                    :style="{
                        color: timer_color,
                        fontSize: `${settings.timerSize}px`,
                    }"
                >
                    {{ displayTime }}
                </span>
            </div>
        </main>

        <!-- Bottom: Widget area (3 spots) -->
        <div class="bottom-widgets" role="region" aria-label="widgets">
            <Solves v-model="solves" class="widget" />
            <!-- placeholders for future widgets -->
            <div class="widget placeholder">
                <h3 class="widget-title">Widget</h3>
                <div class="widget-body">(empty)</div>
            </div>
            <div class="widget placeholder">
                <h3 class="widget-title">Widget</h3>
                <div class="widget-body">(empty)</div>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Full-page container */
.timer-background {
    display: flex;
    flex-direction: column;
    height: 100%; /* full viewport height */
    width: 100%;
    background-color: var(--background);
    color: var(--secondary-foreground);
    box-sizing: border-box;
    padding: 16px;
}

/* Top scramble area */
.scramble-container {
    flex: 0 0 auto;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 8px 12px;
    text-align: center;
    max-height: 120px;
    overflow: hidden;
}

.scramble {
    display: inline-block;
    line-height: 1.2;
    color: var(--secondary-foreground);
    font-family:
        ui-monospace, SFMono-Regular, Menlo, Monaco, "Roboto Mono",
        "Courier New", monospace;
    max-width: 100%;
    letter-spacing: 0.04em;
    padding: 4px 8px;
}

.timer-container {
    flex: 1 1 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
}

.timer-div {
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--secondary-background);
    border-radius: 12px;
    padding: 12px 20px;
    min-width: 260px;
    min-height: 120px;
}

.timer {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    user-select: none;
}

.bottom-widgets {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-top: 12px;
    align-items: start;
}

.widget {
    background: var(--secondary-background);
    border-radius: 10px;
    padding: 10px;
    max-height: 200px;
    height: 200px;
    display: flex;
    flex-direction: column;
}

.widget-title {
    margin: 0 0 6px 0;
    font-size: 14px;
    color: var(--secondary-foreground);
}

.placeholder .widget-body {
    color: var(--secondary-foreground);
    font-size: 13px;
    padding: 8px 0;
}

@media (max-width: 900px) {
    .bottom-widgets {
        grid-template-columns: repeat(2, 1fr);
    }
    .timer-div {
        min-width: 220px;
        min-height: 100px;
    }
}

@media (max-width: 600px) {
    .bottom-widgets {
        grid-template-columns: 1fr;
    }
    .scramble {
        font-size: 14px !important;
        white-space: normal;
    }
    .timer-div {
        padding: 8px 12px;
    }
}
</style>
