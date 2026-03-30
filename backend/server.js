import app from "./app.js";
import { connectDB } from "./config/DB.js";
import { configDotenv } from "dotenv";

configDotenv();


const PORT = process.env.PORT || 8080;




app.listen(PORT,()=>{


    connectDB();
    console.log(`Server running on port ${PORT}`);

})








