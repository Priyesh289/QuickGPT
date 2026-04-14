import express from 'express'
import cors from 'cors'
import dotenv from "dotenv";
import connectDB from './configs/db.js';
import userRouter from './routes/userRoutes.js';
import chatRouter from './routes/chatRoutes.js';
import messageRouter from './routes/messageRoutes.js';
import creditRouter from './routes/creditRouter.js';
import { stripeWebhooks } from './controllers/webhooks.js';

dotenv.config();

const app = express();

await connectDB();

//Stripe Webhooks
app.post('/api/stripe', express.raw({ type: 'application/json' }),
    stripeWebhooks)

//Middleware
app.use(cors())
app.use(express.json());


app.get('/', (req, res) => {
    res.status(200).json({ message: 'server is  running' })
})
app.use('/api/user', userRouter);
app.use('/api/chat', chatRouter);
app.use('/api/message', messageRouter);
app.use('/api/credit', creditRouter);


const PORT = process.env.PORT || 8080

app.listen(PORT, () => {
    console.log(`Server is running http://localhost:${PORT}`)
})
