import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transfer from "../models/Transfer.js";

export const transferMoney = async (req, res) => {
    const { fromAccount, toAccount, amount } = req.body;

    // Basic validation
    if (!fromAccount || !toAccount || fromAccount === toAccount) {
        return res.status(400).json({
            message: "Invalid account details"
        });
    }

    //amount validation 
    if (!Number.isSafeInteger(amount) || amount <= 0) { //safe integer checks wether a value is a whole number 
        return res.status(400).json({
            message: "Amount must be a positive whole number"
        });
    }

    if (
        !mongoose.isValidObjectId(fromAccount) || //it is a mongoose method that checks whether a value can be used as a valid mongodb objectID
        !mongoose.isValidObjectId(toAccount)
    ) {
        return res.status(400).json({
            message: "Invalid account ID"
        });
    }

    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {

            // 1. Deduct money from sender
            const debit = await Account.updateOne(
                {
                    _id: fromAccount,
                    balance: { $gte: amount }
                },
                {
                    $inc: { balance: -amount }
                },
                { session }
            );

            if (debit.modifiedCount !== 1) {
                throw new Error(
                    "Sender account not found or insufficient balance"
                );
            }

            // 2. Add money to receiver
            const credit = await Account.updateOne(
                { _id: toAccount },
                {
                    $inc: { balance: amount }
                },
                { session }
            );

            if (credit.modifiedCount !== 1) {
                throw new Error("Receiver account not found");
            }

            // 3. Save transfer history
            await Transfer.create(
                [{
                    fromAccount,
                    toAccount,
                    amount
                }],
                { session }
            );
        });

        return res.status(200).json({
            message: "Money transferred successfully"
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message || "Transfer failed"
        });

    } finally {
        await session.endSession();
    }
};
