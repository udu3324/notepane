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
	<button class="pane-s pane-hover p-1" onclick={() => goto(resolve("/"))}>notepane</button>
	
	<AuthBar/>
	<PortBar/>

	<div class="absolute right-0 pr-3 z-0">
		<button onclick={toggle} class="pane-s pane-hover p-1">
		<div class="px-1">
			{#if darkmode}
			<i class="fa-regular fa-sun"></i>
			{:else}
			<i class="fa-regular fa-moon"></i>
			{/if}
		</div>
	</button>
	</div>
</div>
