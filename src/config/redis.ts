import {createClient, type RedisClientType} from 'redis';
import {env} from "./env.js";

export const redisClient: RedisClientType = createClient({
    url: env.redisUrl,
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));

redisClient.on("connect", () => console.log(" Redis Connected Successfully  "));

export async function connectRedis():Promise<void>{
    if(!redisClient.isOpen){
await redisClient.connect();

    }
    
}
export async function disconnectRedis(): Promise <void>{
    if (redisClient.isOpen){
        await redisClient.disconnect();
    }
}