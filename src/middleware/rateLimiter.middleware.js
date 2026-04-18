const getClientIdentifier = require("../utils/getClientIdentifier");
const rateLimiterService = require("../services/rateLimiter.services");

const rateLimiterMiddleware = async (req, res, next) => {
    const userIp = getClientIdentifier(req);
    const limit = 5;
    const availableIp = await rateLimiterService(userIp, limit);

    if (!availableIp) {
        return res.status(429).json({ message: "Too many requests, please try again later." });
    }
    return next();
}

module.exports = rateLimiterMiddleware;