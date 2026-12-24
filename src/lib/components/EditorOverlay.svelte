<script>
    let { 
        buttonUnselect = $bindable(), 
        pointerDown = $bindable(), 
        buttonDelete = $bindable(), 
        inputTextarea = $bindable(), 
        text = $bindable(), 
        checkboxPinned = $bindable(), 
        checkboxPublicURL = $bindable(), 
        checkboxPublicPane = $bindable(),
        pinned = $bindable(), 
        publicURL = $bindable(), 
        publicPane = $bindable()
    } = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div onclick={buttonUnselect} onpointerdown={pointerDown} ontouchstart={buttonUnselect} class="fixed grid h-screen w-screen place-content-center bg-black/50">
    <div onclick={(e) => e.stopPropagation()} ontouchstart={(e) => e.stopPropagation()} id="selection" class="pane-l bg-(--theme-background)">
        <textarea oninput={inputTextarea} bind:value={text} placeholder="empty" class="block w-full min-h-96 min-w-96 resize pane-size-limit-full"></textarea>

        <div class="bg-(--theme) text-(--theme-background) flex justify-between font-mono select-none">
            <button onclick={buttonDelete} class="pl-2 cursor-pointer hover:underline">Delete</button>

            <div class="text-xs place-content-center">
                <input id="ppi" oninput={checkboxPinned} type="checkbox" class="cursor-pointer" bind:checked={pinned}>
                <label for="ppi" class="cursor-pointer" title="Pin this note">Pin</label>

                <input id="ppu" oninput={checkboxPublicURL} type="checkbox" class="cursor-pointer" bind:checked={publicURL}>
                <label for="ppu" class="cursor-pointer" title="Create a sharable url">Public URL</label>
                <input id="ppp" oninput={checkboxPublicPane} type="checkbox" class="cursor-pointer" bind:checked={publicPane}>
                <label for="ppp" class="cursor-pointer" title="Display it publicly on the front page">Public Pane</label>
            </div>
        </div>
    </div>
</div>