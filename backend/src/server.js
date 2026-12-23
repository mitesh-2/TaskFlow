
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect to MongoDB before starting server
        await connectDB();

        // Start Express server
        app.listen(PORT, () => {
            console.log(`TaskFlow running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to start TaskFlow:", error.message);
        process.exit(1);
    }
};

startServer();
