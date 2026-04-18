const redis = require("../config/redis");

const saveTodoInCache = async (todo) => {
    await redis.set(`todo`, JSON.stringify(todo));
    await redis.expire('todo', 30);
}

module.exports = saveTodoInCache;