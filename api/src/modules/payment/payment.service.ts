import { paymentsCollection } from "./payment.model.ts";

const loadAllPayments = async () => {
    return paymentsCollection.find().toArray()
}


export default {
    loadAllPayments
}