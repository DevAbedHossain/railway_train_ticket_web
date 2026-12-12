import { Router } from "express";
import paymentController from "./payment.controller.ts";
import SSLCommerzPayment from "sslcommerz-lts";
import 'dotenv/config';
import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { client } from "../../config/db.ts";
import { bookingCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";
import { requireRole, type AuthUser } from "../identity/auth.guard.ts";

export const paymentRouter = Router();

// Payment records are visible to Admin only.
paymentRouter.get("/", requireRole("ADMIN"), paymentController.getAllPayments)

const getSSLCz = () => {
    const sslcz = new SSLCommerzPayment(process.env.SSLCOMMERCE_STORE_ID, process.env.SSLCOMMERCE_STORE_PASS, process.env.SSLCOMMERCE_STORE_IS_LIVE === "true");

    return sslcz;
}


// Any signed-in user may start a payment, but only for a booking they own.
paymentRouter.post("/init", requireRole("PASSENGER", "OPERATOR", "ADMIN"), async (req, res) => {
    // Only the booking id comes from the client; the amount is calculated
    // from the stored booking and the train fare.
    const { bookingId } = req.body ?? {}
    if (typeof bookingId !== "string" || !ObjectId.isValid(bookingId)) {
        res.status(400).send({ success: false, url: null, message: "Invalid bookingId." })
        return
    }

    // Owner comes from the session, never the request; another user's
    // booking returns the same 404 so its existence is not exposed.
    const { userId } = res.locals.authUser as AuthUser
    const booking = await bookingCollection.findOne({ _id: new ObjectId(bookingId), userId })
    if (booking === null || booking.status !== "PENDING_PAYMENT") {
        res.status(404).send({ success: false, url: null, message: "Unpaid booking not found." })
        return
    }

    const train = await trainCollection.findOne({ _id: booking.trainId })
    if (train === null) {
        res.status(404).send({ success: false, url: null, message: "Train not found." })
        return
    }

    // Fare is stored in paisa; SSLCommerz expects taka.
    const totalAmountMinor = train.fare.amountMinor * booking.quantity
    const total_amount = totalAmountMinor / 100

    // Unique per init call.
    const tran_id = `txn_${randomUUID().replace(/-/g, "")}`

    console.log('Payment init: ', { bookingId, quantity: booking.quantity, total_amount, tran_id })

    // Store the latest tran_id so the success callback can find this booking.
    await bookingCollection.updateOne(
        { _id: booking._id, status: "PENDING_PAYMENT" },
        { $set: { providerTransactionId: tran_id, updatedAt: new Date() } }
    )

    const data = {
        total_amount,
        currency: 'BDT',
        tran_id,
        success_url: `${process.env.SERVER_URL}/api/v1/payments/success`,
        fail_url: `${process.env.SERVER_URL}/api/v1/payments/failure`,
        cancel_url: `${process.env.SERVER_URL}/api/v1/payments/cancel`,
        ipn_url: `${process.env.SERVER_URL}/api/v1/payments/ipn`,
        shipping_method: 'Courier',
        product_name: 'Computer.',
        product_category: 'Electronic',
        product_profile: 'general',
        cus_name: 'Customer Name',
        cus_email: 'customer@example.com',
        cus_add1: 'Dhaka',
        cus_add2: 'Dhaka',
        cus_city: 'Dhaka',
        cus_state: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh',
        cus_phone: '01711111111',
        cus_fax: '01711111111',
        ship_name: 'Customer Name',
        ship_add1: 'Dhaka',
        ship_add2: 'Dhaka',
        ship_city: 'Dhaka',
        ship_state: 'Dhaka',
        ship_postcode: 1000,
        ship_country: 'Bangladesh',
    };



    getSSLCz().init(data).then((apiResponse: { GatewayPageURL?: string; failedreason?: string; message?: string; code?: string }) => {
        // Redirect the user to payment gateway
        const GatewayPageURL = apiResponse.GatewayPageURL
        if (!GatewayPageURL) {
            // sslcommerz-lts returns network errors (e.g. ETIMEDOUT) as the
            // response instead of throwing: { message, code } vs { failedreason }.
            const reason = apiResponse.failedreason ?? apiResponse.message
            console.error('SSLCommerz init failed: ', reason)
            res.status(502).send({
                success: false,
                url: null,
                message: apiResponse.code
                    ? "The payment gateway is not reachable right now. Please try again later."
                    : "The payment gateway rejected the request. Please try again."
            })
            return
        }
        res.send({
            success: true,
            url: GatewayPageURL
        })
        console.log('Redirecting to: ', GatewayPageURL)
    }).catch((err: unknown) => {
        console.error('SSLCommerz init error: ', err)
        res.status(502).send({ success: false, url: null })
    });

})




paymentRouter.post("/success", async (req, res) => {
    const failureUrl = `${process.env.CLIENT_URL}/payment/failure`
    const successUrl = `${process.env.CLIENT_URL}/payment/success`

    try {
        const { tran_id, val_id } = req.body ?? {};
        const validationData = {
            val_id
        }

        const validationRes = await getSSLCz().validate(validationData);
        console.log("after validation", validationRes);

        const isValid =
            (validationRes.status === "VALID" || validationRes.status === "VALIDATED") &&
            validationRes.tran_id === tran_id
        if (!isValid) {
            res.redirect(failureUrl)
            return
        }

        const booking = await bookingCollection.findOne({ providerTransactionId: tran_id })
        if (booking === null) {
            res.redirect(failureUrl)
            return
        }
        // Already processed (duplicate callback): nothing to change.
        if (booking.status !== "PENDING_PAYMENT") {
            res.redirect(successUrl)
            return
        }

        const train = await trainCollection.findOne({ _id: booking.trainId })
        const expectedAmountMinor = train ? train.fare.amountMinor * booking.quantity : -1
        if (Math.round(Number(validationRes.amount) * 100) !== expectedAmountMinor) {
            console.error("Paid amount does not match booking total", { tran_id, amount: validationRes.amount })
            res.redirect(failureUrl)
            return
        }

        // Payment status update. confirmedCount only grows inside this
        // transaction and only while seats remain (TRANSACTION_STRATEGY.md).
        const now = new Date()
        const session = client.startSession()
        try {
            await session.withTransaction(async () => {
                const seats = await trainCollection.updateOne(
                    { _id: booking.trainId, confirmedCount: { $lte: 100 - booking.quantity } },
                    { $inc: { confirmedCount: booking.quantity }, $set: { updatedAt: now.toISOString() } },
                    { session }
                )
                const hasSeats = seats.modifiedCount === 1

                await bookingCollection.updateOne(
                    { _id: booking._id, status: "PENDING_PAYMENT" },
                    {
                        $set: {
                            status: hasSeats ? "CONFIRMED" : "PAID_UNCONFIRMED",
                            totalPaid: { amountMinor: expectedAmountMinor, currency: "BDT" },
                            paymentSucceededAt: now,
                            confirmedAt: hasSeats ? now : null,
                            refundNotice: hasSeats ? null : { code: "REFUND_48H", shownAt: now },
                            updatedAt: now,
                        },
                    },
                    { session }
                )
            })
        } finally {
            await session.endSession()
        }

        res.redirect(successUrl)
    } catch (err) {
        console.error("Payment success handling failed: ", err)
        res.redirect(failureUrl)
    }
})