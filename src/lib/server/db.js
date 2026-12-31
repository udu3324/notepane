import { dev } from '$app/environment'
import { env } from '$env/dynamic/private'
import postgres from 'postgres'

const sql = postgres({
    host: dev ? 'localhost' : 'db',
    port: 5432,
    user: env.POSTGRES_USER,
    password: env.POSTGRES_PASSWORD,
    database: env.POSTGRES_DB,
    ssl: env.POSTGRES_SSL === 'true'
})

export default sql