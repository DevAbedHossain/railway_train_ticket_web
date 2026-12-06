import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import router from './routes/index.ts';
import { authHandler } from './modules/identity/auth.ts';

const app: Express = express();

// Every response carries a request id for correlation (API_DESIGN.md section 10).
app.use((req: Request, res: Response, next: NextFunction) => {
    const incoming = req.header('X-Request-Id');
    res.locals.requestId = incoming && incoming.trim() !== '' ? incoming : `req_${Date.now().toString(36)}`;
    res.setHeader('X-Request-Id', res.locals.requestId);
    next();
});

// Better Auth owns /api/auth/* (API_DESIGN.md section 3). Mounted before any
// body parser so the handler reads the raw request body itself.
app.use("/api/auth", authHandler);

app.use(express.urlencoded({ extended: true }));

app.use(express.json());

app.use("/api/v1", router)

app.get('/', (req: Request, res: Response) => {
    res.send('Hello RailBody!');
});

// Envelope-shaped JSON errors; the last registered handler (API_DESIGN.md 5.4).
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        next(err);
        return;
    }

    const isParseFailure =
        typeof err === 'object' && err !== null && (err as { type?: string }).type === 'entity.parse.failed';

    const status = isParseFailure ? 400 : 500;
    const code = isParseFailure ? 'INVALID_REQUEST' : 'INTERNAL_ERROR';
    const message = isParseFailure ? 'Request body is not valid JSON.' : 'Unexpected server error.';

    if (!isParseFailure) {
        console.error(err);
    }

    res.status(status).send({
        error: {
            code,
            message,
            requestId: typeof res.locals?.requestId === 'string' ? res.locals.requestId : 'req_unknown',
        },
    });
});

// app.listen(5000);

export default app;
