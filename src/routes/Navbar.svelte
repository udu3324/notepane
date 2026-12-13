<script>
	import { goto } from "$app/navigation";
	import { resolve } from "$app/paths";
	import { onMount } from "svelte";
	import AuthBar from "./AuthBar.svelte";
	import PortBar from "./PortBar.svelte";

	let darkmode = $state(false)
	let themeclr = $state('')

	function setDarkMode(bool) {
		darkmode = bool
		document.documentElement.classList.toggle("dark", bool)
		localStorage.setItem('theme', bool ? 'dark' : 'light')
		themeclr = getComputedStyle(document.documentElement).getPropertyValue('--theme-background')
	}

	onMount(() => {
		console.log("theme:", localStorage.theme)
		
		setDarkMode(localStorage.getItem('theme') === "dark")
	})

	function toggle() {
		setDarkMode(!darkmode)
	}
</script>

<!-- for mobile os bars n stuff -->
<svelte:head>
	<meta name="theme-color" content={themeclr}>
	<meta name="color-scheme" content={darkmode ? 'dark' : 'light'}>
</svelte:head>

<div class="flex gap-2 p-3">
	<button class="outer p-1" onclick={() => goto(resolve("/"))}>notepane</button>
	
	<AuthBar/>
	<PortBar/>

	<div class="absolute right-0 pr-3">
		<button onclick={toggle} class="outer p-1 px-2">
		{#if darkmode}
		<i class="fa-regular fa-sun"></i>
		{:else}
		<i class="fa-regular fa-moon"></i>
		{/if}
	</button>
	</div>
</div>

<style lang="postcss">
	.outer {
        @apply border-t-2 border-l-2 border-r-4 border-b-8 border-solid;
		@apply cursor-pointer hover:outline-2 hover:outline-(--accent);
        @apply w-fit h-fit text-(--theme);
    }
</style>