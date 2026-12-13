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

<div class="{innercsssearch} fixed grid w-screen place-content-center pointer-events-none">

    <div class="m-2 pane-s bg-(--theme-background) z-10 pointer-events-auto pane-active">
        <div class="py-3 px-2">
            <input bind:this={input} bind:value={search_string} type="text" placeholder="enter your search here" class="outline-none w-60">
            <div class="pt-2">
                <button onclick={exit} class="pane-s pane-hover px-1 mr-1">exit</button> <span>{search_status}</span>
            </div>
        </div>
    </div>

</div>