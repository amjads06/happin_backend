const events = require("../model/eventModel");
const users = require("../model/userModel");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);


// ------------------user----------------------------------------

// add event
exports.addEventController = async (req, res) => {
  console.log("Inside Add Event Controller");

  const {
    title,
    date,
    time,
    duration,
    location,
    price,
    capacity,
    description,
    venueDetails,
    category,
    type,
    contact,
  } = req.body;

  const uploadedBy = req.payload;
  console.log(uploadedBy);
  console.log(req.body);

  const poster = req.file ? req.file.filename : "";
  console.log(poster);

  try {
    const existingEvent = await events.findOne({ title, uploadedBy });

    if (existingEvent) {
      return res.status(401).json("You have already added this event");
    } else {
      const newEvent = new events({
        poster,
        title,
        date,
        time,
        duration,
        location,
        price,
        capacity,
        description,
        venueDetails,
        category,
        type,
        contact,
        uploadedBy,
      });
      await newEvent.save();
      res.status(200).json(newEvent);
    }
  } catch (err) {
    res.status(500).json(err);
    console.log(err);
  }
};

// get all events
exports.getAllEventsController = async (req, res) => {
  console.log("Inside get all events Controller");

  const searchKey = req.query.search || "";

  const query = {
    $or: [
        { title: { $regex: searchKey, $options: "i" } },
        { category: { $regex: searchKey, $options: "i" } },
      ],
    type: { $ne: "sport" },
    status: { $ne: "Pending" },
  };

  try {
    const allEvents = await events.find(query);
    res.status(200).json(allEvents);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get all sports events
exports.getAllSportsController = async (req, res) => {
  console.log("Inside get all sports Controller");

  const searchKey = req.query.search || "";

  const query = {
    $or: [
        { title: { $regex: searchKey, $options: "i" } },
        { category: { $regex: searchKey, $options: "i" } },
      ],
    type: { $ne: "event" },
    status: { $ne: "Pending" },
  };

  try {
    const allEvents = await events.find(query);
    res.status(200).json(allEvents);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get a event(view event)

exports.getAEventController = async (req, res) => {
  console.log("Inside Get a event Controller");
  const { id } = req.params;
  console.log(id);
  try {
    const event = await events.findById({ _id: id });
    res.status(200).json(event);
  } catch (err) {
    res.status(500).json(err);
  }
};

// book an event
exports.eventBookingController = async (req, res) => {
  const { id: eventId } = req.params;
  const userEmail = req.payload;
  const bookingData = req.body; // name, email, phone, tickets, totalAmount
  console.log(`-------------${bookingData.tickets,bookingData.totalAmount}-------------`);
  
  console.log(userEmail);
  console.log(bookingData);

  try {
    // Push booking into EVENT
    const updatedEvent = await events.findByIdAndUpdate(
      eventId,
      {
        $push: { bookedBy: bookingData }
      },
      { new: true }
    );

    console.log(updatedEvent);
    

    if (!updatedEvent) {
      return res.status(404).json("Event not found");
    }


    // Get the newly created bookingId
    const newBooking =
      updatedEvent.bookedBy[updatedEvent.bookedBy.length - 1];
    
    console.log(`-------------------${newBooking}`);
    
    const bookingId = newBooking._id;

    // Save ONLY references in USER
    await users.findOneAndUpdate(
      { email: userEmail },
      {
        $push: {
          bookedEvents: {
            eventId,
            bookingId,
            bookedAt: new Date(),
            totalAmount:bookingData.totalAmount,
            tickets:bookingData.tickets
          }
        }
      }
    );

    res.status(200).json({
      message: "Booking successful",eventId,bookingId
    });

  } catch (error) {
    res.status(500).json(error);
  }
};

// get all booked events of a user
exports.getAllBookedEventsController = async (req, res) => {
console.log("All all Booked events controller");

  try {
    const userEmail = req.payload; 

    const user = await users
      .findOne({ email: userEmail })
      .populate({
        path: "bookedEvents.eventId",
        select: "title date time location poster venueDetails"
      });

    if (!user) {
      return res.status(404).json("User not found");
    }

    res.status(200).json(user.bookedEvents);
  } catch (error) {
    console.error(error);
    res.status(500).json(error);
  }
};


// make payement
exports.makeEventPaymentController = async (req, res) => {
  const { id: eventId } = req.params;
  const email = req.payload;
  const { name, email: userEmail, phone, tickets, totalAmount } = req.body;

  try {
    const event = await events.findById(eventId);
    if (!event) {
      return res.status(404).json("Event not found");
    }

    // TEMP booking (test mode)
    const updatedEvent = await events.findByIdAndUpdate(
      eventId,
      {
        $push: {
          bookedBy: { name, email: userEmail, phone, tickets }
        }
      },
      { new: true }
    );

    const newBooking =
      updatedEvent.bookedBy[updatedEvent.bookedBy.length - 1];

    await users.findOneAndUpdate(
      { email },
      {
        $push: {
          bookedEvents: {
            eventId,
            bookingId: newBooking._id,
            bookedAt: new Date(),
            tickets,
            totalAmount
          }
        }
      }
    );

    // Stripe session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",

      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: event.title,
              description: event.venueDetails,
            },
            unit_amount: Math.round(event.price * 100),
          },
          quantity: tickets,
        },
      ],

      metadata: {
        bookingId: newBooking._id.toString(),
        eventId: eventId.toString(),
        name,
        email: userEmail,
        phone,
        tickets,
        totalAmount,
      },

      success_url: `${process.env.FRONTEND_URL}/payment-success`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-error`,
    });

    res.status(200).json({
      checkoutSessionUrl: session.url,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
};




// -----------------Users event upload and managing part-----------------------

// get all  uploaded events
exports.getAllUploadedEventsController = async (req, res) => {
  console.log("Inside get all upladed events Controller");

  const UserEmail = req.payload;

  const query = {
    uploadedBy: { $eq: UserEmail },
  };

  try {
    const allEvents = await events.find(query);
    res.status(200).json(allEvents);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get a uploaded even

exports.getAUploadedEventController = async (req, res) => {
  console.log("Inside Get a uploded event Controller");
  const { id } = req.params;
  console.log(id);

  try {
    const event = await events.findById({ _id: id });
    res.status(200).json(event);
  } catch (err) {
    res.status(500).json(err);
  }
};

// Update a event
exports.updateEventController = async (req, res) => {
  console.log("Inside update Event Controller");

  const {
    title,
    poster,
    date,
    time,
    duration,
    location,
    price,
    capacity,
    description,
    venueDetails,
    category,
    type,
    contact,
  } = req.body;

  const { id } = req.params;
  console.log(req.body);
  console.log(id);

  const newPoster = req.file ? req.file.filename :poster;
  console.log(newPoster);

  try {
    const updateEvent = await events.findOneAndUpdate(
      { _id:id },
      {
        title,
        date,
        time,
        duration,
        location,
        price,
        capacity,
        description,
        venueDetails,
        category,
        type,
        contact,
        poster:newPoster,
      },
      { new: true }
    );
    res.status(200).json(updateEvent);
  } catch (err) {
    res.status(500).json(err);
  }
};

// Delete a event
exports.deleteAEventController = async (req, res) => {
  console.log("Inside delete a event controller");
  const { id } = req.params;
  console.log(id);
  
  try {
    await events.findByIdAndDelete({ _id: id });
    res.status(200).json("Deleted Successfully");
  } catch (err) {
    res.status(500).json(err);
  }
};








// ---------------------------------admin----------------------------------------------

// get all uploaded events
exports.getAllUploadedEventsAdminController = async (req, res) => {
  console.log("Inside get all upladed events for admin Controller");

  const UserEmail = req.payload;

  try {
    const allEvents = await events.find();
    res.status(200).json(allEvents);
  } catch (error) {
    res.status(500).json(error);
  }
};


//update event status
exports.updateEventStatusAdminController = async (req, res) => {
  console.log("inside update event status controller");
  const { id } = req.params;
  const {status} = req.body
  console.log(id);
  console.log(status);
  
  try {
    const CurrentEvents = await events.findByIdAndUpdate(
      { _id: id },
      {status:status},
      { new: true }
    );
    res.status(200).json(CurrentEvents);
  } catch (error) {
    res.status(500).json(error);
  }
};

// Delete a event by admin
exports.deleteAEventAdminController = async (req, res) => {
  console.log("Inside delete a event Admin controller");
  const { id } = req.params;
  console.log(id);
  
  try {
    await events.findByIdAndDelete({ _id: id });
    res.status(200).json("Deleted Successfully");
  } catch (err) {
    res.status(500).json(err);
  }
};