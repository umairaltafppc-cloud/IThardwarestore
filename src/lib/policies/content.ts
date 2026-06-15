import { PolicyType } from '@prisma/client';

export const POLICY_CONTENT: Record<
  PolicyType,
  { title: string; slug: string; content: string }
> = {
  SHIPPING: {
    title: 'Shipping Policy',
    slug: 'shipping',
    content: `## Shipping Policy

**Last Updated:** January 1, 2026

### Shipping Methods & Delivery Times

TechSource IT Hardware ships to all 50 U.S. states and U.S. territories. We offer the following shipping methods:

- **Standard Ground Shipping:** 3–7 business days — $9.99 flat rate (free on orders over $500)
- **Expedited Shipping:** 2–3 business days — rates calculated at checkout
- **Freight Shipping:** For servers, racks, and large equipment — quoted separately

### Processing Time

Orders are typically processed within 1–3 business days after payment confirmation. Products sourced from distributor warehouses may require additional 1–2 business days for fulfillment.

### Shipping Costs

Shipping costs are displayed clearly at checkout before payment. There are no hidden fees. Freight and oversized items will show estimated shipping costs or require a quote.

### Order Tracking

Once your order ships, you will receive a tracking number via email. Track your shipment through the carrier's website.

### Shipping Restrictions

We do not ship to P.O. boxes for freight or oversized items. Some products may have shipping restrictions based on manufacturer policies.

### Damaged or Lost Shipments

If your package arrives damaged, contact us within 48 hours at support@techsource.example.com with photos of the damage. We will work with the carrier to resolve the issue promptly.

### Contact

For shipping questions: support@techsource.example.com | 1-800-555-0199`,
  },
  RETURN_REFUND: {
    title: 'Return & Refund Policy',
    slug: 'returns',
    content: `## Return & Refund Policy

**Last Updated:** January 1, 2026

### Return Window

Most products may be returned within **30 days** of delivery for a full refund, subject to the conditions below.

### Return Conditions

- Items must be in original, unused condition with all original packaging, accessories, and documentation
- Software licenses and opened software are non-returnable unless defective
- Custom-configured systems and special-order items are non-returnable
- Refurbished and open-box items may have a 14-day return window (noted on product page)

### Restocking Fee

A 15% restocking fee may apply to opened items that are not defective. No restocking fee applies to defective or incorrectly shipped items.

### Return Process

1. Contact support@techsource.example.com or call 1-800-555-0199 to obtain a Return Merchandise Authorization (RMA) number
2. Ship the item to the address provided with the RMA clearly marked on the package
3. Refunds are processed within 5–10 business days after we receive and inspect the returned item

### Refund Method

Refunds are issued to the original payment method. Shipping costs are non-refundable unless the return is due to our error.

### Defective Products

Defective products will be replaced or refunded at no additional cost, including return shipping.

### Contact

Return inquiries: support@techsource.example.com | 1-800-555-0199`,
  },
  PRIVACY: {
    title: 'Privacy Policy',
    slug: 'privacy',
    content: `## Privacy Policy

**Last Updated:** January 1, 2026

### Information We Collect

We collect information you provide directly: name, email, phone, company name, shipping and billing addresses, payment information (processed securely by Stripe), and order history.

### How We Use Your Information

- Process and fulfill orders
- Provide customer support
- Send order confirmations and shipping updates
- Improve our website and services
- Comply with legal obligations

### Information Sharing

We do not sell your personal information. We share data only with service providers necessary to operate our business (payment processors, shipping carriers, distributors for order fulfillment).

### Cookies

We use essential cookies for cart functionality and session management. Analytics cookies help us understand site usage.

### Data Security

We implement industry-standard security measures including SSL encryption, secure password hashing, and access controls.

### Your Rights

You may request access to, correction of, or deletion of your personal data by contacting privacy@techsource.example.com.

### Contact

Privacy inquiries: privacy@techsource.example.com`,
  },
  TERMS: {
    title: 'Terms & Conditions',
    slug: 'terms',
    content: `## Terms & Conditions

**Last Updated:** January 1, 2026

### Agreement

By accessing and using the TechSource IT Hardware website, you agree to these Terms & Conditions.

### Products & Pricing

All prices are listed in U.S. dollars. Prices and availability are subject to change without notice. We reserve the right to correct pricing errors. Product images are representative; actual products may vary slightly.

### Orders

Placing an order constitutes an offer to purchase. We reserve the right to refuse or cancel orders for any reason, including pricing errors, suspected fraud, or product unavailability.

### Payment

Payment is due at time of order unless approved for net terms (business accounts only). We accept major credit cards via Stripe.

### Limitation of Liability

TechSource IT Hardware is not liable for indirect, incidental, or consequential damages arising from use of our products or services. Our liability is limited to the purchase price of the product.

### Governing Law

These terms are governed by the laws of the State of California.

### Contact

Legal inquiries: legal@techsource.example.com`,
  },
  WARRANTY: {
    title: 'Warranty Policy',
    slug: 'warranty',
    content: `## Warranty Policy

**Last Updated:** January 1, 2026

### Manufacturer Warranties

Most products sold by TechSource IT Hardware include a manufacturer's warranty. Warranty terms, duration, and coverage vary by product and manufacturer. Specific warranty information is listed on each product page.

### Standard Warranty Periods

- **New Laptops & Desktops:** Typically 1–3 years manufacturer warranty
- **Servers & Enterprise Equipment:** 3–5 years with optional extended support
- **Networking Equipment:** 1 year to lifetime depending on manufacturer
- **Refurbished Products:** 90 days to 1 year (specified on product page)

### Warranty Claims

For warranty claims, contact us at support@techsource.example.com with your order number, product serial number, and description of the issue. We will coordinate with the manufacturer for repair or replacement.

### Extended Warranties

Extended warranty and support plans may be available for select products. Contact our sales team for options.

### Exclusions

Warranties do not cover damage from misuse, unauthorized modifications, accidents, or normal wear and tear.

### Contact

Warranty support: support@techsource.example.com | 1-800-555-0199`,
  },
  PAYMENT: {
    title: 'Payment Policy',
    slug: 'payment',
    content: `## Payment Policy

**Last Updated:** January 1, 2026

### Accepted Payment Methods

- **Credit/Debit Cards:** Visa, Mastercard, American Express, Discover (processed securely via Stripe)
- **Purchase Orders:** Available for approved business accounts
- **Wire Transfer:** Available for orders over $5,000 (contact sales)
- **Net Terms:** Available for qualified business accounts (application required)

### Payment Security

All card payments are processed through Stripe with PCI-DSS compliant encryption. We do not store full credit card numbers on our servers.

### Pricing Transparency

The total price including product cost, shipping, and applicable taxes is displayed clearly at checkout before you complete your purchase. There are no hidden fees.

### Failed Payments

If payment fails, your order will not be processed. You will be notified and may retry with a different payment method.

### Business Accounts

Business customers may apply for purchase order and net terms payment options. Contact sales@techsource.example.com for application details.

### Contact

Payment inquiries: billing@techsource.example.com | 1-800-555-0199`,
  },
  CANCELLATION: {
    title: 'Cancellation Policy',
    slug: 'cancellation',
    content: `## Cancellation Policy

**Last Updated:** January 1, 2026

### Order Cancellation

You may cancel your order before it has been shipped. To cancel, contact us immediately at support@techsource.example.com or call 1-800-555-0199 with your order number.

### Cancellation Timeframe

- **Standard Products:** Cancellation available until the order enters processing/shipping status
- **Custom Orders:** Custom-configured systems cannot be cancelled once configuration is confirmed
- **Same-Day Shipping:** Orders placed before 2 PM PT with same-day processing may not be cancellable

### Refunds for Cancelled Orders

Cancelled orders will receive a full refund to the original payment method within 5–10 business days.

### Partial Cancellations

If part of your order has shipped, you may cancel only the unshipped items.

### Contact

Cancellation requests: support@techsource.example.com | 1-800-555-0199`,
  },
  CONTACT_SUPPORT: {
    title: 'Contact & Support Policy',
    slug: 'support',
    content: `## Contact & Support Policy

**Last Updated:** January 1, 2026

### Business Information

**TechSource IT Hardware**
123 Technology Drive, Suite 100
San Jose, CA 95110, United States

### Contact Methods

- **Phone:** 1-800-555-0199
- **Email:** support@techsource.example.com
- **Sales:** sales@techsource.example.com
- **Business Hours:** Monday–Friday, 8:00 AM – 6:00 PM Pacific Time

### Response Times

- **General Inquiries:** Within 1 business day
- **Order Issues:** Within 4 business hours
- **Quote Requests:** Within 1 business day
- **Technical Support:** Within 1–2 business days

### Support Channels

- Email support for all inquiries
- Phone support during business hours
- Online contact form at /contact
- Quote request form at /quote for bulk and enterprise orders

### Escalation

If your issue is not resolved within 2 business days, request escalation to a manager at support@techsource.example.com.

### Emergency Support

For critical business downtime related to purchased equipment, call our priority line at 1-800-555-0199 and select option 2.`,
  },
};
