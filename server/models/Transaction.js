import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    planId: { type: String, rquired: true },
    amount: { type: String, rquired: true },
    credits: { type: String, rquired: true },
    isPaid: { type: String, default: false },
}, { timestamps: true })

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;