import { loadStripe } from '@stripe/stripe-js';

// TODO: Replace with your Stripe Publishable Key
// Get this from Stripe Dashboard -> Developers -> API keys
// Use TEST mode key (starts with pk_test_)
export const stripePromise = loadStripe(import.meta.env.STRIPE_PK_KEY);

// Note: For a university project, you can use Stripe test mode
// Test card number: 4242 4242 4242 4242
// Any future expiry date and any 3-digit CVC

