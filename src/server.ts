
import "dotenv/config";
import express from "express";
import type { Application } from "express";
import morgan from "morgan";
import { connectDatabase } from "./database/connection.js";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.middleware.js";
// 1. Corrected the default import here:
import productRoutes from "./routes/product.routes.js"; 
import {connectRedis} from "./config/redis.js";
const app: Application = express();

// 1. Request Parsers & Logging Middleware
app.use(express.json()); 
app.use(morgan("dev"));

// 2. API Routes
// 2. Updated to use the correct imported variable name:
app.use("/api/products", productRoutes); 

// 3. Error Handling Middleware (MUST be after all routes and middleware)
app.use(errorHandler);

async function bootstrap(): Promise<void>{
    try {
        await connectRedis();
         app.listen (env.port ,()=>{
        console.log(`\n ReactMart API running on https://localhost:${env.port}`);
        console.log(`Environment :$ {env.nodeEnv}`);
        console.log (`Database : MongoDB connected\n`);
    });
    } catch (err) {
        console.error("Initialization failed during bootstrap:", err);
        process.exit(1);
        
    }
   
    
   
}
bootstrap().catch((err)=>{
    console.error("Failed to start:" , err);
    process.exit(1)
});


bootstrap().catch((err)=>{
    console.error("Failed to start:" , err);
    process.exit(1)
});

// 4. Start Server
app.listen(env.port, () => {
    console.log(`\n ReactMart API running on http://localhost:${env.port}`);
    console.log(`Environment : ${env.nodeEnv}`);
});