import express, { type Request, type Response } from 'express';

export const availabilityRouter = express.Router();

availabilityRouter.get('/', (req: Request, res: Response) => {
    res.send('events');
});

availabilityRouter.get("/events", (req, res) => {
    res.send({ message: "This is the events route" });
})

// mount the router on an app
// app.use('/calendar', availabilityRouter);