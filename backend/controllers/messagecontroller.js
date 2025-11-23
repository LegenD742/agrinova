

const Message = require("../models/message");
const userdata = require("../models/user");

const getMessages = async (req, res) => {
  try {
    const { vendor, farmer } = req.body;

    if (!vendor || !farmer) {
      return res.status(400).json({ message: "vendor and farmer required" });
    }

    const chat = await Message.findOne({
      "user.vendor": vendor,
      "user.farmer": farmer,
    });

    if (!chat) {
      return res.status(200).json({
        conversation: { message: [] }
      });
    }

    return res.status(200).json({ conversation: chat });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { vendor, farmer, role, content, bargain } = req.body;

    if (!vendor || !farmer || !role || !content)
      return res.status(400).json({ message: "All fields required" });

    const newMsg = {
      role,
      content,
      createdAt: new Date(),
      bargain: bargain || {}
    };

    let chat = await Message.findOne({
      "user.vendor": vendor,
      "user.farmer": farmer,
    });

    if (!chat) {
      chat = await Message.create({
        user: { vendor, farmer },
        message: [newMsg],
      });
    } else {
      chat.message.push(newMsg);
      await chat.save();
    }

    const io = req.app.get("io");
    const roomId = `${vendor}_${farmer}`;

    io.to(roomId).emit("new_message", newMsg);

    return res.status(200).json({
      message: "Message sent",
      conversation: chat
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const deleteChat = async (req, res) => {
  try {
    const { vendor, farmer } = req.body;

    await Message.findOneAndDelete({
      "user.vendor": vendor,
      "user.farmer": farmer
    });

    return res.status(200).json({ message: "Chat deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
const getChatUsers = async (req, res) => {
  try {
    const myId = req.user._id;
    const myRole = req.user.role; 
    console.log("BACKEND ROLE:", req.user.role);
    // Opposite role logic
    const opposite =
      myRole === "farmer"
        ? "vendor"
        : myRole === "vendor"
        ? "farmer"
        : null;

    if (!opposite) {
      return res.status(200).json({ users: [] });
    }

    const users = await userdata
      .find({ role: opposite, _id: { $ne: myId } })
      .select("_id name email role");

    return res.status(200).json({ users });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  deleteChat,
  getChatUsers
};
