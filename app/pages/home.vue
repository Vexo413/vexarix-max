<template>
    <main class="home">
        <header class="hero">
            <h1 class="title">{{ siteName }}</h1>
            <p class="subtitle">
                Lightweight timing app and demo site — practice, measure, and
                track reaction times with a minimal interface.
            </p>

            <nav class="cta">
                <NuxtLink to="/" class="btn">Open Timer</NuxtLink>
                <NuxtLink to="/login" class="btn btn-outline">Log in</NuxtLink>
                <NuxtLink to="/signup" class="btn btn-outline"
                    >Sign up</NuxtLink
                >
            </nav>
        </header>

        <section class="about">
            <h2>About this site</h2>
            <p>
                This project demonstrates a small Nuxt + Vue application with
                client-side authentication flows (login, signup, password reset)
                and a simple timer (index page). Where appropriate, the Supabase
                client is loaded in the browser at runtime to avoid SSR /
                bundler issues.
            </p>

            <h3>Key features</h3>
            <ul>
                <li>
                    Fast, keyboard-driven reaction timer (on the index page)
                </li>
                <li>
                    Authentication pages for login, signup, and password reset
                </li>
                <li>
                    Client-only loading of third-party libraries to avoid SSR
                    issues
                </li>
            </ul>

            <h3>Getting started</h3>
            <ol>
                <li>
                    Open the timer via the "Open Timer" button or the root
                    route.
                </li>
                <li>
                    Create an account or log in to access protected flows (if
                    any).
                </li>
                <li>
                    If you"re testing password recovery, use the reset flow and
                    follow the instructions sent to your email.
                </li>
            </ol>

            <p class="note">
                Site configuration keys (like Supabase URL and anon key) should
                be set in your runtime configuration:
                <code>public.supabaseUrl</code> and
                <code>public.supabaseKey</code>.
            </p>
        </section>

        <footer class="footer">
            <small
                >Built with Nuxt and Vue • &copy; {{ year }}
                {{ siteName }}</small
            >
        </footer>
    </main>
</template>

<script setup>
import { computed } from "vue";
import { useRuntimeConfig } from "#imports";
// definePageMeta({ layout: "no-nav" });
const config = useRuntimeConfig();
const siteName = computed(() => config.public?.siteName ?? "Vexarix");
const year = new Date().getFullYear();
</script>

<style scoped>
.home {
    max-width: 900px;
    margin: 2rem auto;
    padding: 1.25rem;
    font-family:
        system-ui,
        -apple-system,
        "Segoe UI",
        Roboto,
        "Helvetica Neue",
        Arial,
        "Noto Sans",
        "Liberation Sans",
        sans-serif;
    color: #0f172a;
}

.hero {
    text-align: center;
    margin-bottom: 2rem;
}

.title {
    font-size: 2rem;
    margin: 0.25rem 0;
}

.subtitle {
    color: #475569;
    margin-bottom: 1rem;
}

.cta {
    display: flex;
    gap: 0.5rem;
    justify-content: center;
    margin-top: 0.75rem;
}

.btn {
    display: inline-block;
    padding: 0.5rem 0.9rem;
    border-radius: 6px;
    background: #0ea5a4;
    color: white;
    text-decoration: none;
    font-weight: 600;
}

.btn-outline {
    background: transparent;
    border: 1px solid #0ea5a4;
    color: #0ea5a4;
}

.about {
    background: #f8fafc;
    border-radius: 8px;
    padding: 1rem 1.25rem;
    margin-bottom: 1.5rem;
    color: #0f172a;
}

.about h2,
.about h3 {
    margin-top: 0;
}

.note {
    margin-top: 1rem;
    color: #334155;
    font-size: 0.95rem;
    background: #eef2f7;
    padding: 0.6rem;
    border-radius: 6px;
}

.footer {
    text-align: center;
    color: #94a3b8;
    margin-top: 1.5rem;
}
</style>
