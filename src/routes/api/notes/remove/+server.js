import { PASSWORD } from "$env/static/private"
import { clientIP } from "$lib/server/clientIP"
import * as Notes from '$lib/server/notes'
import { consume, ratelimit } from "$lib/server/ratelimit"
import { sendWebhook } from "$lib/server/webhook"

export async function DELETE({ request, getClientAddress }) {
    const ip = clientIP(request, getClientAddress)
    const success = await consume(ip)

    if (!success) {
        return new Response(JSON.stringify({
                error: "ratelimited",
            }), { status: 429 })
    }

    const auth_header = request.headers.get("Authorization")
    const key = auth_header?.replace("Bearer ", "").trim().replace("Bearer", "")
    
    let { id } = await request.json()

    if (!key) {
        sendWebhook(ip, `/notes/remove - no key provided`)
        return new Response(JSON.stringify({
                error: "no key provided",
            }), { status: 401 })
    }

    if (key !== PASSWORD) {
        sendWebhook(ip, `/notes/remove - invalid key`)
        return new Response(JSON.stringify({
                error: "invalid key",
            }), { status: 401 })
    }

    if (!id) {
        return new Response(JSON.stringify({
                error: "no id provided",
            }), { status: 400 })
    }

    const check = await Notes.getNoteByID(id)
    if (check === null) {
        return new Response(JSON.stringify({
                error: "id invalid",
            }), { status: 400 })
    }

    await ratelimit.delete(ip)

    const data = await Notes.removeNote(id)
    
    return new Response(JSON.stringify(data), { status: 200 })
}