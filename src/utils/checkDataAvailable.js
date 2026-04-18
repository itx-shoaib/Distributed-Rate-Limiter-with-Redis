const redis = require("../config/redis");

const checkDataAvailable = async (key) => {
    const data = await redis.get(key);
    if (data) return JSON.parse(data);

    return null;
}

module.exports = checkDataAvailable;