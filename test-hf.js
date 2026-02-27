import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';
dotenv.config();

const token = process.env.HF_TOKEN;
console.log('Token:', token ? `${token.substring(0, 10)}...${token.substring(token.length - 4)}` : 'NOT SET');

const hf = new HfInference(token);

async function test() {
    try {
        console.log('Testing textGeneration...');
        const result = await hf.textGeneration({
            model: 'mistralai/Mistral-7B-Instruct-v0.2',
            inputs: '<s>[INST] Say hello [/INST]',
            parameters: { max_new_tokens: 20 },
            options: { wait_for_model: true }
        });
        console.log('SUCCESS:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.log('ERROR TYPE:', error.constructor.name);
        console.log('ERROR MESSAGE:', error.message);
        if (error.statusCode) console.log('STATUS CODE:', error.statusCode);
        if (error.url) console.log('URL:', error.url);
        console.log('FULL ERROR:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
    }
}

test();
