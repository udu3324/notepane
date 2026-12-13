<script>
    let { text = $bindable(), publish = $bindable(), publicURLCheckbox = $bindable(), publicPaneCheckbox = $bindable() } = $props();
</script>

<div class="flex place-content-center m-3">
    <div class="pane-l">
        <textarea bind:value={text} type="text" placeholder="write text here" class="block w-full min-h-52 min-w-96 resize max-h-[50vh] max-w-[calc(100vh-10rem)]"></textarea>
        <!--<MarkdownEditor bind:valueMD {carta} />-->
        <div class="flex justify-between text-(--theme-background) bg-(--theme) font-mono w-full select-none">
            <button onclick={publish} class="pl-2 hover:underline cursor-pointer">Publish</button>
            <div class="text-xs place-content-center">
                <input type="checkbox" id="pu" class="cursor-pointer" bind:checked={publicURLCheckbox}>
                <label for="pu" class="cursor-pointer" title="Create a sharable url">Public URL</label>
                <input type="checkbox" id="pp" class="cursor-pointer" bind:checked={publicPaneCheckbox}> 
                <label for="pp" class="cursor-pointer" title="Display it publicly on the front page">Public Pane</label>
            </div>
        </div>
    </div>
</div>