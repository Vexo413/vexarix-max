<template>
    <div>
        <NuxtLayout class="layout">
            <NuxtPage />
        </NuxtLayout>
    </div>
</template>

<script setup>
import { useTheme } from "~/composables/useTheme";
import { watchEffect } from "vue";

const { theme } = useTheme();

watchEffect(() => {
    if (process.client) {
        const root = document.documentElement;
        root.style.setProperty("--foreground", theme.value.colors.foreground);
        root.style.setProperty(
            "--secondary-foreground",
            theme.value.colors["secondary-foreground"],
        );
        root.style.setProperty("--background", theme.value.colors.background);
        root.style.setProperty(
            "--secondary-background",
            theme.value.colors["secondary-background"],
        );
        root.style.setProperty("--accent", theme.value.colors.accent);
    }
});
</script>

<style>
:root {
    --foreground: #000000;
    --secondary-foreground: #666666;
    --background: #ffffff;
    --secondary-background: #f8fafc;
    --accent: #0000ff;
}
form {
    display: flex;
    gap: 1rem;
    flex-direction: column;
    align-items: center;
}
body {
    background-color: var(--background);
    color: var(--foreground);
}
* {
    margin: 0px;
    padding: 0px;
    border: 0px;
    font-family: "Outfit", sans-serif;
    /*box-sizing: content-box;*/
}
</style>
