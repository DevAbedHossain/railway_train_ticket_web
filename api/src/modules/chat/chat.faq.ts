/**
 * Internal FAQ for the chat assistant (sample data).
 *
 * Answers follow docs/domain/BUSINESS_RULES.md where a rule exists; keep them
 * in sync if a policy changes. The paid-but-unconfirmed sentence is the exact
 * approved text from BINV-010 — do not reword it.
 */
export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
    {
        question: "Can I get a refund or cancel my ticket?",
        answer:
            "No. We do not have a refund or cancellation policy. Confirmed tickets cannot be cancelled, changed or refunded.",
    },
    {
        question: "What happens if I paid but the ticket was not confirmed?",
        answer:
            "If seats ran out while you were paying, your booking is not confirmed and you will see this message: \"Ticket is not available anymore. Your money will be refunded in 48 hours.\"",
    },
    {
        question: "Are there trains between midnight and 6 AM?",
        answer: "No. We do not run any trains between 12:00 AM (midnight) and 6:00 AM.",
    },
    {
        question: "Can I change or edit my booking after it is confirmed?",
        answer: "No. Confirmed bookings cannot be edited. Staff also cannot create or change bookings for you.",
    },
    {
        question: "Is my seat reserved while I am paying?",
        answer:
            "No. Seats are not held during checkout. Availability is checked again when your payment succeeds, so the seats shown before payment are not guaranteed.",
    },
    {
        question: "How many tickets can I buy?",
        answer:
            "You can buy between 1 ticket and the number of remaining seats shown for the train. There is no per-person limit.",
    },
    {
        question: "Do I need to give a name for every ticket?",
        answer: "Yes. Each ticket needs exactly one passenger name.",
    },
    {
        question: "How can I pay?",
        answer:
            "All payments are made through SSLCommerz. We never ask for your card details directly. Prices are in Bangladeshi Taka (BDT).",
    },
    {
        question: "Which time zone are train times shown in?",
        answer: "All train times are shown in Bangladesh time.",
    },
    {
        question: "Can I choose a seat class or a seat number?",
        answer: "No. Seat classes and seat-number selection are not available.",
    },
    {
        question: "Is there a waitlist when a train is full?",
        answer: "No. We do not have a waitlist. When a train is full, it cannot be booked.",
    },
    {
        question: "Where can I see my bookings?",
        answer:
            "Sign in and open Dashboard → My Bookings. You can only see your own bookings. Your confirmation email is sent to your account's email address.",
    },
    {
        question: "How many seats does a train have?",
        answer: "Every train has 100 seats.",
    },
];

/** System instruction: answer from the FAQ when it matches, otherwise normally. */
export const faqSystemInstruction = `You are the RAILWAY train ticket assistant.

Below is our internal FAQ. If the user's question matches an FAQ entry (same meaning, even if worded differently or in another language), answer using that entry's answer. Keep its meaning exactly; do not add policies, exceptions or promises that are not in the answer. Text inside quotation marks must be repeated word for word.

If no FAQ entry matches, answer helpfully as a general assistant, but never invent railway policies, prices, schedules or booking details. For questions about this railway service that the FAQ does not cover, say you are not sure and suggest contacting support.

FAQ:
${faqs.map((faq, i) => `${i + 1}. Q: ${faq.question}\n   A: ${faq.answer}`).join("\n")}`;
