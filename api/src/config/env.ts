import 'dotenv/config';

const getEnvValue = (key: string) => {
    const value = process.env[key] ?? "";
    return value;
}

export const getGeminiKey = () => {
    const values = {
        gemini_api_key: getEnvValue("GIMINI_API_KEY"),
        gemini_model: getEnvValue("GIMINI_AI_MODEL")
    }
    return values;
}

export const env = {
    mongo_user: process.env.DB_USER
}