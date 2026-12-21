require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");

const migrateUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const roleResult = await User.updateMany(
            { role: { $exists: false } },
            { $set: { role: "user" } }
        );

        const statusResult = await User.updateMany(
            { isActive: { $exists: false } },
            { $set: { isActive: true } }
        );

        console.log("Migration completed!");
        console.log("Roles updated:", roleResult.modifiedCount);
        console.log("Account statuses updated:", statusResult.modifiedCount);

    } catch (error) {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

migrateUsers();