import { Router } from "express";
import { trainRouter } from "../modules/train/train.route.ts";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { paymentRouter } from "../modules/payment/payment.route.ts";
import { bookingRouter } from "../modules/booking/booking.route.ts";
import adminRouter from "../modules/admin/admin.route.ts";
import { chatRouter } from "../modules/chat/chat.router.ts";

const router = Router();

router.use("/trains", trainRouter);
router.use("/bookings", bookingRouter)
router.use("/payments", paymentRouter)
router.use("/availability", availabilityRouter)
router.use("/admin", adminRouter)
router.use("/chat", chatRouter)

export default router;