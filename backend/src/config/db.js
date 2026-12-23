
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("MongoDB connected successfully");

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);

        if (error.reason?.servers) {
            for (const [address, server] of error.reason.servers) {
                console.log("Server:", address);
                console.log("Type:", server.type);
                console.log("Error:", server.error?.message);
            }
        }

        throw error;
    }
};

module.exports = connectDB;
