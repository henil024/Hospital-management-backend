import dotenv from "dotenv"
import connectDB from "./db/index.js"

dotenv.config({
    path: "./.env",
});

connectDB()
    .then(() => {
        console.log("Database is ready for the server!");
    })
    .catch((err) => {
        console.log("MONGO db connection failed !!! ", err);
    });