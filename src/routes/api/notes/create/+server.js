import { PASSWORD } from "$env/static/private"
import { clientIP } from "$lib/server/clientIP"
import * as Notes from '$lib/server/notes'
import { consume, ratelimit } from "$lib/server/ratelimit"
import { sendWebhook } from "$lib/server/webhook"

export async function POST({ request, getClientAddress }) {
    const ip = clientIP(request, getClientAddress)
    const success = await consume(ip)

    if (!success) {
        return new Response(JSON.stringify({
                error: "ratelimited",
            }), { status: 429 })
    }

    const auth_header = request.headers.get("Authorization")
    const key = auth_header?.replace("Bearer ", "").trim().replace("Bearer", "")
    
    const { markdown, public_url, public_pane, created_at, modified_at } = await request.json()
    

    if (!key) {
        sendWebhook(ip, `/notes/create - no key provided`)
        return new Response(JSON.stringify({
                error: "no key provided",
            }), { status: 400 })
    }

    if (key !== PASSWORD) {
        sendWebhook(ip, `/notes/create - invalid key`)
        return new Response(JSON.stringify({
                error: "invalid key",
            }), { status: 400 })
    }

    if (!markdown) {
        return new Response(JSON.stringify({
                error: "no markdown provided",
            }), { status: 400 })
    }

    if (typeof public_url !== "boolean" || typeof public_pane !== "boolean") {
        return new Response(JSON.stringify({
                error: "invalid public_url/public_pane provided",
            }), { status: 400 })
    }
    
    await ratelimit.delete(ip)

    const data = await Notes.addNote(markdown, public_url, public_pane, created_at, modified_at)
    
    return new Response(JSON.stringify(data), { status: 200 })
}