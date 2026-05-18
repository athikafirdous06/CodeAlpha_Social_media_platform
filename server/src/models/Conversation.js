import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
  {
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }]
  },
  { timestamps: true }
);

ConversationSchema.index({ members: 1 });

export default mongoose.model("Conversation", ConversationSchema);
