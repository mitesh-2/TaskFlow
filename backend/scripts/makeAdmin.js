const mongoose = require("mongoose");
require("dotenv").config();

const User = require("../src/models/User");

const makeAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.argv[2];

        if (!email) {
            console.log("Please provide an email address.");
            process.exitCode = 1;
            return;
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            console.log("User not found. Register first.");
            process.exitCode = 1;
            return;
        }

        user.role = "admin";
        user.isActive = true;

        await user.save();

        console.log(`${user.email} is now an admin.`);
    } catch (error) {
        console.error("Error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

makeAdmin();