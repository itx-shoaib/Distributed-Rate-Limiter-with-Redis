const redis = require("../config/redis")

const rateLimiterService = async (userIp, limit) => {
    try {
        // ==========================================
        // ❌ OLD: FIXED WINDOW LOGIC (COMMENTED OUT)
        // ==========================================
        // const key = `rate_limit:${userIp}`;
        // const count = await redis.incr(key);
        // if (count === 1) {
        //     await redis.expire(key, 60);
        // }
        // return count <= limit; 

        // ==========================================
        // ✅ NEW: SLIDING WINDOW LOGIC (USING ZSET)
        // ==========================================
        const key = `rate_limit_sliding:${userIp}`;
        
        const currentTime = Date.now(); // Current time in exactly milliseconds
        const windowSizeInMs = 60 * 1000; // 60 seconds
        const windowStart = currentTime - windowSizeInMs; // Exactly 60 seconds ago

        // 1. Delete all requests older than 'windowStart' (This is the rolling "reset")
        await redis.zremrangebyscore(key, 0, windowStart);

        // 2. Count how many valid requests are STILL in the 60-second window
        const currentCount = await redis.zcard(key);

        // 3. Check if the user is over the limit
        if (currentCount >= limit) {
            return false; // ⛔ Limit reached, drop the request
        }

        // 4. If they are under the limit, add right NOW'S exact timestamp to the list
        await redis.zadd(key, currentTime, currentTime);
        
        // 5. Tell Redis to delete this key if the user doesn't come back in 60s (Saves RAM)
        await redis.expire(key, 60); 

        return true; // ✅ allowed
    } catch (error) {
        console.error("Error in rate limiting:", error);
        return false;
    }
}

module.exports = rateLimiterService;