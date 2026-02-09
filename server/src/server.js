require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 8080;

connectDB();
app.locals.port = PORT;

app.listen(PORT, () => {
    console.log(`✅ Server listening on http://localhost:${PORT}`);
    console.log("ℹ️  If you see ECONNREFUSED, ensure your client is using this port.");
    console.log("ℹ️  Health check: GET /");
});