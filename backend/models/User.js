const { default: mongoose } = require("mongoose");
const bcrypt = require("bcryptjs");
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    businessName: { type: String, default: "" },
    businessDescription: { type: String, default: "" },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    invoiceTemplate: {
      type: String,
      enum: ["classic", "structured", "modern"],
      default: "classic",
    },
    invoicePaperSize: {
      type: String,
      enum: ["A4", "A5"],
      default: "A4",
    },
  },
  { timestamps: true },
);

//Password Hashing

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

//Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
module.exports = mongoose.model("User", userSchema);
