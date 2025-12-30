const multer =require("multer")

const storage=multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,"./imageUploads")
    },
    filename:(req,file,cb)=>{
        cb(null,`image-${Date.now()}-${file.originalname}`)
    }
})

const fileFilter=(req,file,cb)=>{
    if(file.mimetype=='image/jpg'||file.mimetype=='image/jpeg'||file.mimetype=='image/png'||file.mimetype=='image/webp'||file.mimetype=='image/avif'){
        cb(null,true)
    }else{
        cb(null,false)
        return cb(new Error ("Accepts only png,jpg,jpeg,webp"))
    }
}
const multerConfig=multer({
    storage,
    fileFilter
})

module.exports=multerConfig