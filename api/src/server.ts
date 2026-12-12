import app from "./app.ts";
import { client } from "./config/db.ts";

const PORT = Number(process.env.PORT) || 5000;

// Connect first so no request reaches a handler before MongoDB is ready;
// exit if the database is unreachable instead of serving errors.
try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
} catch (err) {
    console.error("Could not connect to MongoDB:", err);
    process.exit(1);
}
