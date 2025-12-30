const users = require("../model/userModel");
const jwt = require("jsonwebtoken");

// Register
exports.registerController = async (req, res) => {
  console.log("inside register controller");
  console.log(req.body); //data is coming in req.body
  const { username, password, email, phone } = req.body;
  console.log(username, password, email, phone);
  // logic
  try {
    const existingUser = await users.findOne({ email: email });
    if (existingUser) {
      res.status(404).json("User Already Existing");
    } else {
      const newUser = new users({
        username,
        email,
        password,
        phone,
      });
      await newUser.save();
      res.status(200).json(newUser);
    }
  } catch (error) {
    res.status(500).json(error);
  }
};

// login
exports.loginController = async (req, res) => {
  console.log("inside loginController");
  const { password, email } = req.body;
  // console.log(password, email);
  try {
    const existingUser = await users.findOne({ email });
    if (existingUser) {
      if (existingUser.password == password) {
        console.log("inside jwt");
        const token = jwt.sign(
          { userMail: existingUser.email, role: existingUser.role },
          process.env.JWTSecretKey
        );
        // console.log(token);
        res.status(200).json({ existingUser, token });
      } else {
        res.status(401).json("Invalid Credentials");
      }
    } else {
      res.status(404).json("User not Found...Please register!!!");
    }
  } catch (err) {
    res.status(500).json(err);
  }
};

// Google login
exports.googleLoginController = async (req, res) => {
  console.log("inside Google login Controller");
  const { password, email, username, profile } = req.body;
  console.log(password, email, username, profile);

  try {
    const existingUser = await users.findOne({ email });
    if (existingUser) {
      const token = jwt.sign(
        { userMail: existingUser.email, role: existingUser.role },
        process.env.JWTSecretKey
      );
      res.status(200).json({ existingUser, token });
    } else {
      const newUser = new users({
        username,
        email,
        password,
        profile,
      });
      await newUser.save();
      const token = jwt.sign(
        { userMail: newUser.email, role: newUser.role },
        process.env.JWTSecretKey
      );
      res.status(200).json({ existingUser: newUser, token });
    }
  } catch (err) {
    res.status(500).json(error);
  }
};

// -----Edit User details-------------

exports.updateUserDetailsController = async (req, res) => {
  console.log("Inside update user profile Controller");

  const { username, password, profile, bio, phone, role } = req.body;

  const updateProfile = req.file ? req.file.filename : profile;
  const email = req.payload;

  try {
    const updateUser = await users.findOneAndUpdate(
      { email },
      { username, password, bio, role, profile: updateProfile, email, phone },
      { new: true }
    );
    res.status(200).json(updateUser);
  } catch (err) {
    res.status(500).json(err);
  }
};

// -------------------------admin---------------------------

// get all  uploaded events
exports.getAllUsersController = async (req, res) => {
  console.log("Inside get all users events Controller");

  const UserEmail = req.payload;

  const query = {
    email: { $ne: UserEmail },
  };

  try {
    const allUsers = await users.find(query);
    res.status(200).json(allUsers);
  } catch (error) {
    res.status(500).json(error);
  }
};

// Remove a user
exports.deleteAUserController = async (req, res) => {
  console.log("Inside delete user controller");
  const { id } = req.params;
  console.log(id);

  try {
    await users.findByIdAndDelete({ _id: id });
    res.status(200).json("Deleted Successfully");
  } catch (err) {
    res.status(500).json(err);
  }
};
