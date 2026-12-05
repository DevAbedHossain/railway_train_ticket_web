import { Router } from "express";
import paymentController from "./payment.controller.ts";
import SSLCommerzPayment from "sslcommerz-lts";
import 'dotenv/config';
import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { bookingCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";

export const paymentRouter = Router();

paymentRouter.get("/", paymentController.getAllPayments)


paymentRouter.post("/init", async (req, res) => {
    // Only the booking id comes from the client; the amount is calculated
    // from the stored booking and the train fare.
    const { bookingId } = req.body ?? {}
    if (typeof bookingId !== "string" || !ObjectId.isValid(bookingId)) {
        res.status(400).send({ success: false, url: null, message: "Invalid bookingId." })
        return
    }

    const booking = await bookingCollection.findOne({ _id: new ObjectId(bookingId) })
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

    const data = {
        total_amount,
        currency: 'BDT',
        tran_id,
        success_url: 'http://localhost:3000/payment/success',
        fail_url: 'http://localhost:3000/payment/failure',
        cancel_url: 'http://localhost:3000/payment/cancel',
        ipn_url: 'http://localhost:3000/ipn',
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

    const sslcz = new SSLCommerzPayment(process.env.SSLCOMMERCE_STORE_ID, process.env.SSLCOMMERCE_STORE_PASS, process.env.SSLCOMMERCE_STORE_IS_LIVE === "true")

    sslcz.init(data).then((apiResponse: { GatewayPageURL?: string; failedreason?: string }) => {
        // Redirect the user to payment gateway
        const GatewayPageURL = apiResponse.GatewayPageURL
        if (!GatewayPageURL) {
            console.error('SSLCommerz init failed: ', apiResponse.failedreason)
            res.status(502).send({ success: false, url: null })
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