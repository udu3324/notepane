<script>
    let { innercsssearch = $bindable(), search_string = $bindable(), search_status = $bindable() } = $props();

    let input

    function exit() {
        innercsssearch = 'hidden'
        search_status = ''
        search_string = undefined
    }

    $effect(() => {
        if (innercsssearch === "") {
            input.focus()
        }
    })
</script>

<div class="{innercsssearch} fixed grid w-screen place-content-center">
    <div class="m-2 p-3 w-64 outer bg-(--theme-background) z-10">
        <input bind:this={input} bind:value={search_string} type="text" placeholder="enter your search here" class="outline-none w-full">
        <div class="pt-2">
            <button onclick={exit} class="outer px-1 outerh mr-1">exit</button> <span>{search_status}</span>
        </div>
    </div>
</div>


<style lang="postcss">
    @reference "tailwindcss";

    .outer {
        @apply border-t-2 border-l-2 border-r-4 border-b-8 border-solid border-(--theme) text-(--theme);
    }

    .outerh {
        @apply cursor-pointer hover:outline-2 hover:outline-(--accent);
    }

</style>