import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { priceId } = req.body;

        // Validate price ID
        const validPrices = [
            process.env.VITE_STRIPE_PRICE_97,
            process.env.VITE_STRIPE_PRICE_68
        ];

        if (!validPrices.includes(priceId)) {
            return res.status(400).json({ error: 'Invalid price ID' });
        }

        // Create Checkout Session for embedded mode
        const session = await stripe.checkout.sessions.create({
            ui_mode: 'embedded',
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            mode: 'payment',
            return_url: `${req.headers.origin}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
        });

        res.status(200).json({ clientSecret: session.client_secret });
    } catch (error) {
        console.error('Stripe error:', error);
        res.status(500).json({ error: error.message });
    }
}
