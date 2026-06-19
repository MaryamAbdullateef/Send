import dotenv from 'dotenv'
dotenv.config();

export type JwtExpiry = "1h"| "3h"

function required (key:string):string{
    const value = process.env[key];
    if (!value) throw new Error(`missing environment value`)
        return value
}

function optional (key:string , fallback:string):string{
    return process.env[key] || fallback
}

export const env ={
    port: Number (optional("PORT", "5000")),
    nodeEnv: optional("NODE_ENV", "development"),
    isDev: optional ("NODE_ENV", "development"),
    mongoUri: required ("DATABASE_URL"),
    jwtSecret: required ("JWT_SECRET"),
    jwtExpiresIn: optional ("JWT_EXPIRE_IN" , "1hr") as JwtExpiry,
 redisUrl: required ("REDIS_URL")
}as const

