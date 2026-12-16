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

    //amount validation should be 
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({
            message: "Amount must be a positive number"
        });
    }

    //this is ammount id validation this checks whether both account IDs have a valid objectID reprentation that mongoose can cast
    if (
        !mongoose.isValidObjectId(fromAccount) || //it is a mongoose method that checks whether a value can be used as a valid mongodb objectID
        !mongoose.isValidObjectId(toAccount)
    ) {
        return res.status(400).json({
            message: "Invalid account ID"
        });
    }

    //starting a session, this create a mongodb session think of a session as a way to group database operations together so they can participate in one transaction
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
                    $inc: { balance: -amount } //$inc is an operator which is used to atomically inc or dec a numeric field by a specifie amount inside a single document
                },
                { session } // this tells mongodb to execute this update as part of our current transaction, without it the operation would bot participate in this transaction 
            );

            //checking wether the deduction happened
            if (debit.modifiedCount !== 1) {
                throw new Error(
                    "Sender account not found or insufficient balance"
                ); //herer we used transaction callback failed so this is different from other 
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
