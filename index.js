// 7. Import dotenv
require("dotenv").config()   //loads .env file contents into process.env by default


// 1. Import express
const express=require("express")


// 5. Import cors
const cors=require("cors")


// 8. Import router
const router =require("./router")

// 11. Import connection file
require("./db/connection.js")

// 2. create server
const happinServer=express()

// 6. tell server to use cors
happinServer.use(cors())


// 10. Parse  request
happinServer.use(express.json())


// 9.tell server to use router
happinServer.use(router)

// image Multer---------------
happinServer.use("/imageUploads",express.static("./imageUploads"))


// 3. create port
const PORT= 4000


// 4. tell server to listen
happinServer.listen(PORT,()=>{
    console.log(`Happin Server started at Port number : ${PORT} , waiting for client request `);
})

