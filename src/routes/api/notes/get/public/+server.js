import { clientIP } from '$lib/server/clientIP'
import * as Notes from '$lib/server/notes'
import { consume } from "$lib/server/ratelimit"

export async function GET({ request, getClientAddress }) {
    const ip = clientIP(request, getClientAddress)
    const success = await consume(ip)
    
    if (!success) {
        return new Response(JSON.stringify({
                error: "ratelimited",
            }), { status: 429 })
    }

    let sensitive = await Notes.getNotes()

    let safe = []
    sensitive.forEach(note => {
        if (!note.public_pane) return
        
        safe.push(Notes.sanitizeNote(note))
    })

    //console.log(safe)
    
    return new Response(JSON.stringify(safe), { status: 200 })
}