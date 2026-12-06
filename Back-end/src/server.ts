import app from "./app.js";
import dotenv from "dotenv";
import { redisConnection } from "./utils/cache.js";
dotenv.config();
await redisConnection();

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

server.on("error", (error) => {
    console.error("falid to start server: ", error);
    process.exit(1);
})