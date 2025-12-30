const express = require("express")
const { registerController, loginController, updateUserDetailsController, getAllUsersController, deleteAUserController, googleLoginController } = require("./controller/userController")
const jwtMiddleware = require("./middleware/jwtMiddleware")
const multerConfig = require("./middleware/imageMulterMiddleware")
const multer = require("multer")
const { getAllEventsController, addEventController, getAllSportsController, getAllUploadedEvents, getAllUploadedEventsController, getAUploadedEventController, updateEventController, getAEventController, deleteAEventController, getAllUploadedEventsAdminController, updateEventStatusAdminController, deleteAEventAdminController, eventBookingController, getAllBookedEventsController, makeEventPaymentController, paymentSuccessController, getPaymentSuccessByEventController } = require("./controller/eventController")

const router = express.Router()

// ------------common--------------------------------------

// register
router.post("/register",registerController)

// login
router.post("/login",loginController)

//Google login
router.post("/google-login",googleLoginController)

// --------user---------------------------------------------------

// Update user profile
router.put("/update-user-profile",jwtMiddleware,multerConfig.single("profile"),updateUserDetailsController)

//get all events
router.get("/all-events",getAllEventsController)

//get all sports
router.get("/all-sports",getAllSportsController)

// get A user uploaded event
router.get("/view-event/:id",getAEventController)

// delete a event
router.delete("/delete-event/:id",deleteAEventController)

// Book an event
router.put("/book-event/:id",jwtMiddleware,eventBookingController)

// makepayment
router.put("/make-payment/:id",jwtMiddleware,makeEventPaymentController)

// get all booked events of a user
router.get("/booked-events",jwtMiddleware,getAllBookedEventsController)


// ---------------------------------users Event managing part------------------------

// Add event
router.post("/add-event",jwtMiddleware,multerConfig.single("poster"),addEventController)

// get user uploaded event
router.get("/uploaded-events",jwtMiddleware,getAllUploadedEventsController)

// get A user uploaded event
router.get("/uploaded-event/:id",jwtMiddleware,getAUploadedEventController)

// Update an event
router.put("/update-event/:id",jwtMiddleware,multerConfig.single("poster"),updateEventController)




// -----------------------------------------ADMIN-------------------------------------------------------------


// get all users
router.get("/all-users",jwtMiddleware,getAllUsersController)

// get all events
router.get("/all-events-admin",getAllUploadedEventsAdminController)

// remove user
router.delete("/remove-user/:id",deleteAUserController)

// update status of events
router.put("/update-event-status/:id",updateEventStatusAdminController)


// Delete a event
router.delete("/delete-event-admin/:id",deleteAEventAdminController)



module.exports = router