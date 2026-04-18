const express = require("express");


const app = express();

app.use(express.json());
app.use('/v1/api', require("./src/routes/test.routes"))


module.exports = app