import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
    {
        accountHolder: {
            type: String,
            required: true
        },

        balance: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Account = mongoose.model("Account", accountSchema);

export default Account;