import { redisClient } from "./cache.js";

const DEFAULT_TTL = 300; // 5 minutes
const NULL_TTL = 60;     // 1 minute
const NULL_MARKER = '__NULL__';

async function getOrSet<T>(cacheKey: string, fetchFn: () => Promise<T>, TTL: number = DEFAULT_TTL): Promise<T | null> {
    try {

        const cached = await redisClient.get(cacheKey);
        
        if (cached !== null) {
            if (cached === NULL_MARKER) return null;
            return JSON.parse(cached) as T;
        }
    } catch (err) {
        console.error("Redis read failed:", err);
    }

    const fresh = await fetchFn();

    try {
        if (fresh === null || fresh === undefined) {
            await redisClient.set(cacheKey, NULL_MARKER, { EX: NULL_TTL });
            return null;
        }
        await redisClient.set(cacheKey, JSON.stringify(fresh), { EX: TTL })

    } catch (err) {
        console.error("Redis write failed:", err);
    }
    return fresh;
}

export default getOrSet;