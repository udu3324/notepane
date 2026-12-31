<script>
	import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
	import { onMount } from "svelte";
	import Pane from "$lib/components/Pane.svelte";
	import Navbar from "$lib/navigation/Navbar.svelte";
	import { between } from "$lib";
	import SearchBar from "$lib/components/SearchBar.svelte";
	import PublishPanel from "$lib/components/PublishPanel.svelte";
	import EditorOverlay from "$lib/components/EditorOverlay.svelte";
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

    function submitNoteToPublish() {
        if (input.length === 0) return
        
        fetch('/api/notes/create', {
            method: "POST",
            headers: {
                'content-type': 'application/json',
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
                'content-type': 'application/json',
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
<EditorOverlay
    buttonUnselect={unselect} 
    pointerDown={pointerDownEvent} 
    buttonDelete={() => submitNotesDeletion(selected.id)} 
    inputTextarea={(e) => submitNotesModification(e.target.value, undefined, undefined, undefined)} 
    bind:text={textAreaMarkdown} 
    checkboxPinned={() => submitNotesModification(undefined, undefined, undefined, !pinned)} 
    checkboxPublicURL={() => submitNotesModification(undefined, !publicURL, undefined, undefined)} 
    checkboxPublicPane={() => submitNotesModification(undefined, undefined, !publicPane, undefined)} 
    bind:pinned={pinned} 
    bind:publicURL={publicURL} 
    bind:publicPane={publicPane}
/>
{/if}

{#if authenticated}

<SearchBar bind:search_string={search_str} bind:innercsssearch={hideSearch} bind:search_status={searchStatus}/>
<Navbar/>

<div>
    <PublishPanel bind:text={input} publish={submitNoteToPublish} bind:publicURLCheckbox={publicURLCreation} bind:publicPaneCheckbox={publicPaneCreation}/>
    
    {#if pinnedCount > 0}
    <div class="px-3 pt-3 border-t-2 border-(--theme)">
        <button class="pane-s mr-1">pinned <span class="text-sm">({pinnedCount})</span></button>
    </div>
    <div class="p-3">
        <div class="panes-inner">
            {#each notes as note (note.id)}
                {#if note.pinned}
                    <Pane uniqueMouse="true" note={note} onFocus={() => {selected = note}}/>
                {/if}
            {/each}
        </div>
    </div>
    {/if}
    
    <div class="px-3 pt-3 border-t-2 border-(--theme)">
        <button class:pane-active-2={hideSearch === '' ? true : false} class="pane-s pane-hover hover:outline-dashed mr-1" onclick={() => {hideSearch = ''}}>search</button>
        <button onclick={() => setFilter("all")} class:pane-active={allActive} class="pane-s pane-hover mr-1">all <span class="text-sm">({allCount})</span></button>
        <button onclick={() => setFilter("url")} class:pane-active={urlActive} class="pane-s pane-hover mr-1">public url <span class="text-sm">({publicURLCount})</span></button>
        <button onclick={() => setFilter("public")} class:pane-active={publicActive} class="pane-s pane-hover">public pane <span class="text-sm">({publicPaneCount})</span></button>
    </div>
    <div class="panes">
        <div class="panes-inner">
            {#each notes as note (note.id)}
                {#if !note.pinned}
                    {#if allActive}
                        {#if search_str}
                            {#if note.markdown.toLowerCase().includes(search_str.toLowerCase())}
                            <Pane uniqueMouse="true" note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                            {/if}
                        {:else}
                        <Pane uniqueMouse="true" note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                        {/if}
                    {:else if urlActive && note.public_url}
                        {#if search_str}
                            {#if note.markdown.toLowerCase().includes(search_str.toLowerCase())}
                            <Pane uniqueMouse="true" note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                            {/if}
                        {:else}
                        <Pane uniqueMouse="true" note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                        {/if}
                    {:else if publicActive && note.public_pane}
                        {#if search_str}
                            {#if note.markdown.toLowerCase().includes(search_str.toLowerCase())}
                            <Pane uniqueMouse="true" note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
                            {/if}
                        {:else}
                        <Pane uniqueMouse="true" note={note} styleMobile="overflow: hidden" onFocus={() => {selected = note}}/>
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
</style>