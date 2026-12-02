import express, { type Express, type Request, type Response } from 'express';
import router from './routes/index.ts';
import { authHandler } from './modules/identity/auth.ts';

const app: Express = express();

// Better Auth owns /api/auth/* (API_DESIGN.md section 3). Mounted before any
// body parser so the handler reads the raw request body itself.
app.use("/api/auth", authHandler);

app.use("/api/vi", router)

app.get('/', (req: Request, res: Response) => {
    res.send('Hello RailBody!');
});

// app.listen(5000);

export default app;