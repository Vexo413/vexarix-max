app/components/NavBar.vue#L1-300
<template>
    <header class="nav">
        <div class="nav-left">
            <template v-if="user">
                <NuxtLink to="/" class="nav-link">Timer</NuxtLink>
            </template>
            <NuxtLink to="/home" class="nav-link">Home</NuxtLink>
        </div>

        <div class="nav-right">
            <template v-if="user">
                <button
                    class="profile"
                    @click="toggleMenu"
                    ref="menuButton"
                    :aria-expanded="menuOpen"
                    aria-haspopup="true"
                >
                    <img
                        v-if="user.user_metadata?.avatar_url"
                        :src="user.user_metadata.avatar_url"
                        alt="avatar"
                        class="avatar"
                    />
                    <div v-else class="avatar-initials" aria-hidden="true">
                        {{ initials }}
                    </div>
                </button>

                <div
                    v-if="menuOpen"
                    class="dropdown"
                    role="menu"
                    aria-label="User menu"
                >
                    <NuxtLink
                        to="/account"
                        class="dropdown-item"
                        @click="toggleMenu"
                        >Account</NuxtLink
                    >
                    <NuxtLink
                        to="/settings"
                        class="dropdown-item"
                        @click="toggleMenu"
                        >Settings</NuxtLink
                    >
                    <button
                        class="dropdown-item"
                        @click="onSignOut"
                        :disabled="signingOut"
                    >
                        Sign out
                    </button>
                </div>
            </template>

            <template v-else>
                <NuxtLink to="/login" class="btn">Sign in</NuxtLink>
                <NuxtLink to="/signup" class="btn btn-primary"
                    >Sign up</NuxtLink
                >
            </template>
        </div>
    </header>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRuntimeConfig } from "#imports";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "vue-router";

const menuOpen = ref(false);
const loadingUser = ref(true);
const user = ref(null);
const signingOut = ref(false);
const menuButton = ref(null);

const config = useRuntimeConfig();
const supabaseUrl = config.public?.supabaseUrl;
const supabaseKey = config.public?.supabaseKey;
const supabase = createClient(supabaseUrl, supabaseKey);
const { data, error } = await supabase.auth.getSession();
if (data.session) user.value = data?.session.user ?? null;
supabase.auth.onAuthStateChange((event, session) => {
    user.value = session?.user ?? null;
});

loadingUser.value = false;
const router = useRouter();

function toggleMenu() {
    menuOpen.value = !menuOpen.value;
}

const initials = computed(() => {
    const u = user.value;
    if (!u) return "";
    const name = u.user_metadata?.full_name || u.email || "";
    return name
        .split(" ")
        .map((s) => s[0] || "")
        .slice(0, 2)
        .join("")
        .toUpperCase();
});

async function onSignOut() {
    toggleMenu();
    if (!supabase) return;
    signingOut.value = true;
    try {
        await supabase.auth.signOut();
        user.value = null;
        menuOpen.value = false;
        const router = useRouter();
        router.push("/login");
    } catch (err) {
        console.error("Sign out error", err);
    } finally {
        signingOut.value = false;
    }
}
</script>

<style scoped>
/* Layout */
.nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.6rem 1rem;
    background-color: var(--secondary-background);
    border-bottom: 1px solid var(--accent);
    box-shadow: 0 1px 0 var(--accent);
    position: relative;
    z-index: 50;
    gap: 1rem;
}

/* Left side */
.nav-left {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.nav-link {
    color: var(--secondary-foreground);
    text-decoration: none;
    font-size: 1rem;
    padding: 0.25rem 0.4rem;
    border-radius: 6px;
    transition:
        background-color 150ms ease,
        color 150ms ease;
}

.nav-link:hover,
.nav-link:focus {
    background-color: var(--accent);
    color: var(--foreground);
    outline: none;
}

/* Right side */
.nav-right {
    display: flex;
    align-items: center;
    gap: 0.6rem;
}

/* Buttons */
.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.45rem 0.75rem;
    border-radius: 6px;
    font-weight: 600;
    color: var(--secondary-foreground);
    background: transparent;
    border: 1px solid var(--accent);
    text-decoration: none;
    cursor: pointer;
    transition:
        background-color 150ms ease,
        transform 80ms ease,
        box-shadow 120ms ease;
}

.btn:focus {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
}

.btn:hover {
    background: var(--accent);
    color: var(--foreground);
}

/* Primary button */
.btn-primary {
    background: var(--accent);
    color: var(--foreground);
    border-color: transparent;
    box-shadow: 0 1px 0 var(--accent);
}

.btn-primary:hover {
    background: color-mix(in srgb, var(--accent) 80%, black);
    transform: translateY(-1px);
}

/* Profile button (avatar) */
.profile {
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: 999px;
    border: none;
    background: transparent;
    cursor: pointer;
    position: relative;
}

.profile:focus {
    outline: 3px solid var(--accent);
    outline-offset: 3px;
}

/* Avatar image */
.avatar {
    width: 40px;
    height: 40px;
    border-radius: 999px;
    object-fit: cover;
    display: block;
    border: 1px solid var(--accent);
}

/* Avatar initials */
.avatar-initials {
    width: 100%;
    height: 100%;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--accent);
    color: var(--foreground);
    font-weight: 700;
    letter-spacing: 0.01em;
    font-size: 0.9rem;
    border: 1px solid var(--accent);
}

/* Dropdown menu */
.dropdown {
    position: absolute;
    right: 1rem;
    top: calc(100% + 8px);
    min-width: 180px;
    background: var(--secondary-background);
    border-radius: 10px;
    border: 2px solid var(--accent);
    padding: 0.45rem 0.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    z-index: 60;
    animation: dropdown-fade 160ms ease;
}

/* Dropdown items share styles for links and buttons */
.dropdown-item {
    font-size: 1rem;
    display: block;
    box-sizing: border-box;
    width: 100%;
    text-align: left;
    padding: 0.5rem 0.75rem;
    border-radius: 8px;
    color: var(--secondary-foreground);
    background: transparent;
    text-decoration: none;
    border: none;
    cursor: pointer;
}

.dropdown-item:hover,
.dropdown-item:focus {
    background: var(--accent);
    color: var(--foreground);
    outline: none;
}

/* Disabled sign out button */
.dropdown-item[disabled] {
    opacity: 0.5;
    cursor: not-allowed;
}

/* Small screens: ensure dropdown fits and navbar wraps if necessary */
@media (max-width: 560px) {
    .nav {
        padding: 0.5rem;
    }

    .nav-left,
    .nav-right {
        gap: 0.5rem;
    }

    .dropdown {
        right: 0.5rem;
        left: 0.5rem;
        min-width: auto;
    }

    .nav-link {
        font-size: 0.9rem;
    }

    .btn {
        padding: 0.4rem 0.6rem;
        font-size: 0.9rem;
    }
}

/* Simple animation for dropdown */
@keyframes dropdown-fade {
    from {
        transform: translateY(-6px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
}
</style>
