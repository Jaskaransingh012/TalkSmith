import express from "express";
import dotenv from 'dotenv';
// @ts-ignore
import cors from 'cors';
import executionRoutes from "./routes/execution.routes";
import userRoutes from "./routes/user.routes";
import courseRoutes from "./routes/courses.routes";



dotenv.config();



const app = express();
app.use(cors());
app.use(express.json());





app.use("/api/users", userRoutes);

app.use("/api/courses", courseRoutes);


app.use("/api/execute", executionRoutes );

export default app;
