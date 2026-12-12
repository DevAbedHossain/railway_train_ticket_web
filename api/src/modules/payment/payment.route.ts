import { Router } from "express";
import paymentController from "./payment.controller.ts";
import SSLCommerzPayment from "sslcommerz-lts";
import 'dotenv/config';
import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { client } from "../../config/db.ts";
import { bookingCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";
import { paymentsCollection } from "./payment.model.ts";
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
    const { userId, name, email } = res.locals.authUser as AuthUser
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
        shipping_method: 'NO',
        product_name: `Train ticket x${booking.quantity}`,
        product_category: 'Travel',
        product_profile: 'non-physical-goods',
        // Customer identity comes from the session; address fields are
        // gateway-required placeholders (the app collects no address).
        cus_name: name || 'Passenger',
        cus_email: email || 'no-reply@example.com',
        cus_add1: 'Dhaka',
        cus_add2: 'Dhaka',
        cus_city: 'Dhaka',
        cus_state: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh',
        cus_phone: '01711111111',
    };



    getSSLCz().init(data).then((apiResponse) => {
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




/** Thrown inside the transaction to abort it as a logged no-op. */
class PaymentNoOp extends Error {}

/**
 * SSLCommerz success callback (browser POST). Only a provider-validated
 * success changes state (TRANSACTION_STRATEGY.md section 5.2):
 *
 * 1. Validate `val_id` with SSLCommerz and match `tran_id` + amount.
 * 2. In ONE transaction: insert the payment record, re-check the booking is
 *    still PENDING_PAYMENT, run the capacity-guarded increment
 *    (`confirmedCount + quantity <= capacity`), and set CONFIRMED or
 *    PAID_UNCONFIRMED. Any no-op condition aborts, rolling back every write,
 *    so duplicate/concurrent callbacks never double-count seats.
 */
paymentRouter.post("/success", async (req, res) => {
    const failureUrl = `${process.env.CLIENT_URL}/payment/failure`
    const successUrl = `${process.env.CLIENT_URL}/payment/success`

    try {
        const { tran_id, val_id } = req.body ?? {};
        if (typeof tran_id !== "string" || typeof val_id !== "string" || val_id === "") {
            console.warn("Payment success NO_OP: missing tran_id/val_id")
            res.redirect(failureUrl)
            return
        }

        const validationRes = await getSSLCz().validate({ val_id });

        const isValid =
            (validationRes.status === "VALID" || validationRes.status === "VALIDATED") &&
            validationRes.tran_id === tran_id
        if (!isValid) {
            console.warn("Payment success NO_OP: validation failed", { tran_id, status: validationRes.status })
            res.redirect(failureUrl)
            return
        }

        const booking = await bookingCollection.findOne({ providerTransactionId: tran_id })
        if (booking === null) {
            console.warn("Payment success NO_OP: unknown tran_id", { tran_id })
            res.redirect(failureUrl)
            return
        }
        // Already processed (duplicate callback): nothing to change.
        if (booking.status !== "PENDING_PAYMENT") {
            console.info("Payment success NO_OP: duplicate callback", { tran_id })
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

        const now = new Date()
        const totalPaid = { amountMinor: expectedAmountMinor, currency: "BDT" as const }
        const session = client.startSession()
        try {
            await session.withTransaction(async () => {
                // Payment record (idempotency lock once the unique index on
                // payments.providerTransactionId exists).
                await paymentsCollection.insertOne(
                    {
                        _id: new ObjectId(),
                        bookingId: booking._id,
                        provider: "SSLCOMMERZ",
                        providerTransactionId: tran_id,
                        providerValidationId: val_id,
                        status: "SUCCEEDED",
                        amount: totalPaid,
                        receivedAt: now,
                        createdAt: now,
                        updatedAt: now,
                    },
                    { session }
                )

                // Capacity guard is part of the update filter, using the
                // train's own capacity — never a preceding read.
                const seats = await trainCollection.updateOne(
                    {
                        _id: booking.trainId,
                        $expr: { $lte: [{ $add: ["$confirmedCount", booking.quantity] }, "$capacity"] },
                    },
                    { $inc: { confirmedCount: booking.quantity }, $set: { updatedAt: now.toISOString() } },
                    { session }
                )
                const hasSeats = seats.modifiedCount === 1

                const updated = await bookingCollection.updateOne(
                    { _id: booking._id, status: "PENDING_PAYMENT", providerTransactionId: tran_id },
                    {
                        $set: {
                            status: hasSeats ? "CONFIRMED" : "PAID_UNCONFIRMED",
                            totalPaid,
                            paymentSucceededAt: now,
                            confirmedAt: hasSeats ? now : null,
                            refundNotice: hasSeats ? null : { code: "REFUND_48H", shownAt: now },
                            updatedAt: now,
                        },
                    },
                    { session }
                )
                // Booking no longer pending (a concurrent callback won):
                // abort so the payment insert and seat increment roll back.
                if (updated.modifiedCount !== 1) throw new PaymentNoOp()
            })
        } catch (err) {
            if (!(err instanceof PaymentNoOp)) throw err
            console.info("Payment success NO_OP: booking already finalised", { tran_id })
        } finally {
            await session.endSession()
        }

        res.redirect(successUrl)
    } catch (err) {
        console.error("Payment success handling failed: ", err)
        res.redirect(failureUrl)
    }
})

// Non-success outcomes never change state; they are logged as NO_OP and the
// browser is sent to the matching page.
paymentRouter.post("/failure", (req, res) => {
    console.info("Payment failure NO_OP", { tran_id: req.body?.tran_id })
    res.redirect(`${process.env.CLIENT_URL}/payment/failure`)
})

paymentRouter.post("/cancel", (req, res) => {
    console.info("Payment cancel NO_OP", { tran_id: req.body?.tran_id })
    res.redirect(`${process.env.CLIENT_URL}/payment/cancel`)
})

// IPN is acknowledged but not acted on yet: only the validated browser
// success callback above confirms bookings.
paymentRouter.post("/ipn", (req, res) => {
    console.info("Payment IPN NO_OP", { tran_id: req.body?.tran_id, status: req.body?.status })
    res.status(200).send({ received: true })
})
