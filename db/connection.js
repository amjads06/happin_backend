const mongoose =require("mongoose")
const connectionString= process.env.DATABASE

mongoose.connect(connectionString).then((res)=>{
    console.log("MongoDB connected successfulyy");
}).catch((err)=>{
    console.log(`MongoDB connection failed due to : ${err} `);
})