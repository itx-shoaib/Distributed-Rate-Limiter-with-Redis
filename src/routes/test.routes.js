const express = require("express");
const rateLimiterMiddleware = require("../middleware/rateLimiter.middleware");
const checkDataAvailable = require("../utils/checkDataAvailable");
const saveTodoInCache = require("../services/saveTodoInCache.services");

const router = express.Router();

router.get("/test", rateLimiterMiddleware, async (req, res) => {
    const availableData = await checkDataAvailable('todo');
    if (availableData) return res.json(availableData);

    const response = await fetch("https://jsonplaceholder.typicode.com/todos");
    const todos = await response.json();

    await saveTodoInCache(todos);
    res.json(todos);
})

module.exports = router;

