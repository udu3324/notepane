<script>
	import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
	import { onMount } from "svelte";
	import Pane from "./Pane.svelte";
	import Navbar from "../Navbar.svelte";
	import { between } from "$lib";
	import SearchBar from "./SearchBar.svelte";
	//import { Carta, MarkdownEditor } from "carta-md";
    //import 'carta-md/default.css';

    let authenticated = $state(false)

    let notes = $state([])
    let pinnedCount = $derived(notes.filter(note => note.pinned).length)
    let allCount = $derived(notes.filter(note => !note.pinned).length)
    let publicPaneCount = $derived(notes.filter(note => note.public_pane && !note.pinned).length)
    let publicURLCount = $derived(notes.filter(note => note.public_url && !note.pinned).length)

    let input = $state("")
    let publicURLCreation = $state(false)
    let publicPaneCreation = $state(false)

    let deletedNotes = []

    let allActive = $state(true)
    let urlActive = $state(false)
    let publicActive = $state(false)

    let htmlTitle = $state()
    let selected = $state()
    let selectedReadyToShow = $state(false)
    let textAreaMarkdown = $state()
    let publicURL = $state()
    let publicPane = $state()
    let pinned = $state()
    $effect(() => {
        if (selected) {
            textAreaMarkdown = selected.markdown
            publicURL = selected.public_url
            publicPane = selected.public_pane
            pinned = selected.pinned
            confirmDelete = false

            htmlTitle = `editing note from ${selected.created_at.substring(0, 10)} - ${selected.modified_at.substring(0, 10)}`
            
            setTimeout(() => {selectedReadyToShow = true}, 10)
        } else {
            htmlTitle = undefined
        }
    })

    onMount(() => {
        //check if has key stored
        if (localStorage.getItem("key") === null) goto(resolve("/"))

        fetch('/api/auth', {
            method: "GET",
            headers: {
                "authorization": `Bearer ${localStorage.getItem("key").replaceAll("\"", "")}`
            }
        })
        .then((res) => {
            if (res.status === 200) {
                authenticated = true

                submitNotesRequest()
            } else {
                //invalid key
                localStorage.removeItem('key')
                goto(resolve("/"))
            }
        })
    })

    function submitNotesRequest() {
        fetch('/api/notes/get', {
            method: "GET",
            headers: {
                "authorization": `Bearer ${localStorage.getItem("key").replaceAll("\"", "")}`
            }
        })
        .then(response=>response.json())
        .then((data) => {
            notes = data
            //console.log(notes)
        })
    }

    function submitNotesAddition() {
        if (input.length === 0) return
        
        fetch('/api/notes/create', {
            method: "POST",
            headers: {
                "authorization": `Bearer ${localStorage.getItem("key").replaceAll("\"", "")}`
            },
            body: JSON.stringify({
                markdown: input,
                public_url: publicURLCreation,
                public_pane: publicPaneCreation
            })
        })
        .then(response=>response.json())
        .then((data) => {
            input = ''
            publicURLCreation = false
            publicPaneCreation = false

            //be efficient and dont do submitNotesRequest()
            notes = [data[0], ...notes]
        })
    }

    let confirmDelete = false
    function submitNotesDeletion(id) {
        if (!confirmDelete) {
            confirmDelete = true
            alert("Are you sure you want to delete this? Press the button again to continue.")
            return
        }

        fetch('/api/notes/remove', {
            method: "DELETE",
            headers: {
                "authorization": `Bearer ${localStorage.getItem("key").replaceAll("\"", "")}`
            },
            body: JSON.stringify({
                "id": id
            })
        })
        .then(response=>response.json())
        .then((data) => {
            deletedNotes.push(data)

            //be efficient and dont do submitNotesRequest()

            let index = notes.findIndex((note) => note.id === id)

            notes.splice(index, 1)
            notes = notes

            selected = undefined
            selectedReadyToShow = false
        })

        confirmDelete = false
    }

    function submitNotesModification(markdown, publicURL, publicPane, pinned) {
        //console.log(markdown, publicURL, publicPane, pinned)
        fetch('/api/notes/modify', {
            method: "POST",
            headers: {
                "authorization": `Bearer ${localStorage.getItem("key").replaceAll("\"", "")}`,
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                id: selected.id,
                markdown: markdown,
                public_url: publicURL,
                public_pane: publicPane,
                pinned: pinned
            })
        })
        .then(response=>response.json())
        .then((data) => {
            //console.log("updated", data)

            let index = notes.findIndex((note) => note.id === selected.id)
            notes[index] = data
        })
    }

    // filter buttons
    function setFilter(option) {
        allActive = false
        urlActive = false
        publicActive = false

        switch (option) {
            case 'all':
                allActive = true
                break
            case 'url':
                urlActive = true
                break
            case 'public':
                publicActive = true
                break
        }
    }

    // editor pane event
    let x, y
    function unselect(event) {
        let diffX = event.x
        let diffY = event.y

        if (event.x === undefined) { //its a mobile touch
            diffX = event.changedTouches[0].clientX
            diffY = event.changedTouches[0].clientY
        }
        
        if (between(x, diffX, 5) && between(y, diffY, 5)) {
            selected = undefined
            selectedReadyToShow = false
        }
    }

    

    // editor pane event
    function pointerDownEvent(event) {
        x = event.clientX
        y = event.clientY
    }

    /*
    const carta = new Carta({
		// Remember to use a sanitizer to prevent XSS attacks
		// sanitizer: mySanitizer
	});

	let valueMD = ""
    */

    let search_str = $state()
    let hideSearch = $state('hidden')
    let searchStatus = $state('...')
    $effect(() => {
        if (search_str) {
            let count = 0
            
            notes.forEach(note => {
                let contains = note.markdown.toLowerCase().includes(search_str.toLowerCase())
                if (!contains) {
                    return
                }
                
                if (allActive) {
                    count++
                } else if (urlActive && note.public_url) {
                    count++
                } else if (publicActive && note.public_pane) {
                    count++
                }
            });

            searchStatus = `${count} pane(s) found`
        }
    })
</script>

<svelte:head>
    <title>{htmlTitle}</title>
</svelte:head>

{#if selectedReadyToShow}
<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div onclick={unselect} onpointerdown={pointerDownEvent} ontouchstart={unselect} class="fixed grid h-screen w-screen place-content-center bg-black/50">
    <div onclick={(e) => e.stopPropagation()} ontouchstart={(e) => e.stopPropagation()} id="selection" class="border-t-2 border-l-2 border-r-8 border-solid bg-(--theme-background) border-(--theme)">
        <textarea oninput={(e) => submitNotesModification(e.target.value, undefined, undefined, undefined)} bind:value={textAreaMarkdown} placeholder="empty" class="w-full min-h-96 min-w-96 max-h-[calc(100vh-3.5rem)] resize" style="max-width: var(--pane-width-max);"></textarea>

        <div class="bg-(--theme) text-(--theme-background) flex justify-between font-mono">
            <button onclick={() => submitNotesDeletion(selected.id)} class="pl-2">Delete</button>

            <div class="text-xs place-content-center">
                <input id="ppi" oninput={() => submitNotesModification(undefined, undefined, undefined, !pinned)} type="checkbox" bind:checked={pinned}>
                <label for="ppi" class="select-none" title="Pin this note">Pin</label>

                <input id="ppu" oninput={() => submitNotesModification(undefined, !publicURL, undefined, undefined)} type="checkbox" bind:checked={publicURL}>
                <label for="ppu" class="select-none" title="Create a sharable url">Public URL</label>
                <input id="ppp" oninput={() => submitNotesModification(undefined, undefined, !publicPane, undefined)} type="checkbox" bind:checked={publicPane}>
                <label for="ppp" class="select-none" title="Display it publicly on the front page">Public Pane</label>
            </div>
        </div>
    </div>
</div>
{/if}

{#if authenticated}

<SearchBar bind:search_string={search_str} bind:innercsssearch={hideSearch} bind:search_status={searchStatus}/>
<Navbar/>

<div>
    <div class="flex place-content-center m-3">
        <div class="border-t-2 border-l-2 border-r-8 border-solid border-(--theme)">
            <textarea bind:value={input} type="text" placeholder="markdown" class="w-full min-h-52 min-w-96 resize" style="max-width: var(--pane-width-max);"></textarea>
            <!--<MarkdownEditor bind:valueMD {carta} />-->            
            <div class="flex justify-between text-(--theme-background) bg-(--theme) font-mono w-full">
                <button onclick={submitNotesAddition} class="pl-2 hover:underline">Publish</button>

                <div class="text-xs place-content-center">
                    <input type="checkbox" id="pu" bind:checked={publicURLCreation}>
                    <label for="pu" class="select-none" title="Create a sharable url">Public URL</label>

                    <input type="checkbox" id="pp" bind:checked={publicPaneCreation}> 
                    <label for="pp" class="select-none" title="Display it publicly on the front page">Public Pane</label>
                </div>
            </div>
        </div>
    </div>
    
    <div class="px-3 pt-3 border-t-2 border-(--theme)">
        <button class="outer mr-1">pinned <span class="text-sm">({pinnedCount})</span></button>
    </div>
    <div class="panes border-b-2 border-(--theme)">
        <div class="panes-inner">
            {#each notes as note (note.id)}
                {#if note.pinned}
                    <Pane note={note} onFocus={() => {selected = note}}/>
                {/if}
            {/each}
        </div>
    </div>

    <div class="px-3 pt-3">
        <button class:active={hideSearch === '' ? true : false} class="outer mr-1" onclick={() => {hideSearch = ''}}>search</button>
        <button onclick={() => setFilter("all")} class:active={allActive} class="outer mr-1">all <span class="text-sm">({allCount})</span></button>
        <button onclick={() => setFilter("url")} class:active={urlActive} class="outer mr-1">public url <span class="text-sm">({publicURLCount})</span></button>
        <button onclick={() => setFilter("public")} class:active={publicActive} class="outer">public pane <span class="text-sm">({publicPaneCount})</span></button>
    </div>
    <div class="panes">
        <div class="panes-inner">
            {#each notes as note (note.id)}
                {#if !note.pinned}
                    {#if allActive}
                        {#if search_str}
                            {#if note.markdown.toLowerCase().includes(search_str.toLowerCase())}
                            <Pane note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                            {/if}
                        {:else}
                        <Pane note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                        {/if}
                    {:else if urlActive && note.public_url}
                        {#if search_str}
                            {#if note.markdown.toLowerCase().includes(search_str.toLowerCase())}
                            <Pane note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                            {/if}
                        {:else}
                        <Pane note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                        {/if}
                    {:else if publicActive && note.public_pane}
                        {#if search_str}
                            {#if note.markdown.toLowerCase().includes(search_str.toLowerCase())}
                            <Pane note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                            {/if}
                        {:else}
                        <Pane note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                        {/if}
                    {/if}
                {/if}
            {/each}
        </div>
    </div>
</div>
{/if}

<style lang="postcss">
    @reference "tailwindcss";

    textarea {
        @apply text-(--theme);
        margin-bottom: -6px;
    }

    .panes {
        @apply p-3 gap-2 flex flex-wrap;
    }
    .panes-inner {
        @apply gap-2 flex flex-wrap;
    }

    @media only screen and (max-device-width: 570px) {
		.panes {
            @apply place-content-center;
		}
        .panes-inner {
            @apply grid grid-flow-row grid-cols-2 gap-2;
        }
	}

    .outer {
        @apply border-t-2 border-l-2 border-r-4 border-b-8 border-solid border-(--theme);
        @apply w-fit h-fit px-1 text-(--theme);
        @apply cursor-pointer hover:outline-2 hover:outline-(--accent);
    }

    .active {
        @apply outline-2 outline-(--accent);
    }
</style>