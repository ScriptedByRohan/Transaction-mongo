import mongoose from "mongoose";

const transferSchema = new mongoose.Schema(
    {
        fromAccount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: true
        },

        toAccount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        status: {
            type: String,
            enum: ["completed"],
            default: "completed"
        }
    },
    {
        timestamps: true
    }
);

const Transfer = mongoose.model("Transfer", transferSchema);

export default Transfer;