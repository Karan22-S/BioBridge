import ChatMessage from "../models/ChatMessage.js";

export const sendMessage = async (req, res) => {
  try {
    const { receiverId, orderId, message } = req.body;
    const chat = await ChatMessage.create({
      senderId: req.user._id,
      receiverId,
      orderId,
      message,
    });
    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({ message: "Could not send message", error: error.message });
  }
};

export const getConversation = async (req, res) => {
  try {
    const { userId, orderId } = req.query;
    const query = {
      $or: [
        { senderId: req.user._id, receiverId: userId },
        { senderId: userId, receiverId: req.user._id },
      ],
    };
    if (orderId) query.orderId = orderId;

    const messages = await ChatMessage.find(query).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Could not load messages", error: error.message });
  }
};
