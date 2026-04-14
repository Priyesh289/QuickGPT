import Chat from "../models/Chat.js";
import openai from "../configs/openai.js";
import axios from 'axios'
import client from "../configs/imageKIt.js";
import User from "../models/user.js";

//Text-based AI Chat Message Controller
export const textMessageController = async (req, res) => {
    try {
        const userId = req.user._id;

        //check credits
        if (req.user.credits < 1) {
            res.json({
                success: false,
                message: "You don't have enough credits to use this feature"
            })
        }
        const { chatId, prompt } = req.body;

        const chat = await Chat.findOne({ userId, _id: chatId })
        chat.messages.push({
            role: "user", content: prompt, timestamp: Date.now(),
            isImage: false
        })
        const { choices } = await openai.chat.completions.create({
            model: "gemini-3-flash-preview",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
        });

        const reply = {
            ...choices[0].message,
            timestamp: Date.now(),
            isImage: false
        }

        chat.messages.push(reply);
        await chat.save();
        await User.updateOne({ _id: userId }, { $inc: { credits: -1 } });

        return res.json({ success: true, reply })

    } catch (error) {
        console.log(error);
        res.json({ succes: false, message: error.message })
    }
}


//Image Generation Message Cotroller
export const imageMessageController = async (req, res) => {
    try {
        const userId = req.user._id;

        //check credits
        if (req.user.credits < 2) {
            return res.json({
                success: false,
                message: "You don't have enough credits to use this feature"
            })
        }

        const { promt, chatId, isPublished } = req.body;

        //Find Chat
        const chat = await Chat.findOne({ userId, _id: chatId })

        //Push user message
        chat.messages.push({
            role: "user",
            content: promt,
            timestamp: Date.now(),
            isImage: false
        })

        //Encode the prompt
        const endcodePrompt = encodeURIComponent(promt);

        //Construct ImageKit AI generation URL
        const generatedImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${endcodePrompt}/quickgpt/${Date.now()}.png?tr=w-800,h-800`;

        //Tringger generation by fetching from ImageKit
        const aiImageResponse = await axios.get(generatedImageUrl, { responseType: 'arraybuffer' })

        //Convert to Base64
        const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data, "binary").toString('base64')}`;


        //Upload to ImageKit Media Library
        const UploadResponse = await client.files.upload({
            file: base64Image,
            fileName: `${Date.now()}.png`,
            folder: "quickgpt"
        })
        console.log(UploadResponse)

        const reply = {
            role: 'assistant',
            content: UploadResponse.url,
            timestamp: Date.now(),
            isImage: true,
            isPublished
        }


        await chat.save();

        await User.updateOne({ _id: userId }, { $inc: { credits: -2 } });
        chat.messages.push(reply)
        return res.json({ success: true, reply });


    } catch (error) {
        console.log(error);

        res.json({ success: false, message: error })
    }
}

