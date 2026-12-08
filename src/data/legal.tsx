import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SITE, formatINR } from './site';

/**
 * POLICY CONTENT — template text prepared for PADIPS.
 * Please have these policies reviewed by a legal professional and updated
 * with confirmed operational details before launch.
 */
export interface Policy {
  slug: string;
  title: string;
  intro: string;
  sections: { h: string; body: ReactNode }[];
}

const contact = (
  <p>
    {SITE.company}, {SITE.address.join(' ')} · Phone: <a href={SITE.phoneHref}>{SITE.phone}</a> · Email:{' '}
    <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
  </p>
);

export const POLICIES: Record<string, Policy> = {
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    intro: `This Privacy Policy explains how ${SITE.company} (“PADIPS”, “we”, “us”) collects, uses and protects your information when you use our website.`,
    sections: [
      { h: 'Information we collect', body: <><p>We may collect information you provide directly, such as your name, email address, phone number, shipping address and any message you send through our forms.</p><p>We may also collect basic technical information such as browser type and pages visited to help us improve the website.</p></> },
      { h: 'How we use your information', body: <ul><li>To respond to enquiries and provide customer support.</li><li>To process and deliver orders once online ordering is available.</li><li>To send newsletters if you have subscribed (you can unsubscribe at any time).</li><li>To improve our products, services and website experience.</li></ul> },
      { h: 'Cart and wishlist data', body: <p>Your shopping bag, wishlist and recently viewed products are stored locally in your browser (localStorage) so they persist between visits. This data stays on your device and can be cleared through your browser settings.</p> },
      { h: 'Sharing of information', body: <p>We do not sell your personal information. We may share information with trusted service providers (such as delivery partners or payment processors) only as needed to provide our services, or where required by law.</p> },
      { h: 'Data security', body: <p>We take reasonable measures to protect your information. However, no method of transmission over the internet is completely secure.</p> },
      { h: 'Your choices', body: <p>You may request access to, correction of or deletion of your personal information by contacting us using the details below.</p> },
      { h: 'Contact us', body: contact },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    intro: `These Terms & Conditions govern your use of the PADIPS website operated by ${SITE.company}. By using this website, you agree to these terms.`,
    sections: [
      { h: 'Use of the website', body: <p>You agree to use this website only for lawful purposes and in a way that does not infringe the rights of others or restrict their use of the website.</p> },
      { h: 'Products and pricing', body: <><p>We make every effort to display products, colours and descriptions accurately. Products made with natural materials such as Areca palm sheaths may vary in tone and texture.</p><p>Prices currently shown on the website are demonstration prices and are subject to confirmation. Prices, availability and offers may change without notice.</p></> },
      { h: 'Orders', body: <p>Online checkout is currently in preview mode and no orders or payments are processed through the website. To place an order, please contact us directly. We reserve the right to accept or decline any order.</p> },
      { h: 'Intellectual property', body: <p>All content on this website, including the PADIPS name, logo, text and design, is the property of {SITE.company} unless otherwise stated, and may not be used without permission.</p> },
      { h: 'Limitation of liability', body: <p>To the fullest extent permitted by law, {SITE.company} shall not be liable for any indirect or consequential loss arising from the use of this website or our products.</p> },
      { h: 'Governing law', body: <p>These terms are governed by the laws of India, and any disputes shall be subject to the jurisdiction of the courts of Coimbatore, Tamil Nadu.</p> },
      { h: 'Contact us', body: contact },
    ],
  },
  'shipping-policy': {
    slug: 'shipping-policy',
    title: 'Shipping Policy',
    intro: 'We aim to deliver your PADIPS products safely and thoughtfully packed. Shipping details below are indicative and will be confirmed when online ordering launches.',
    sections: [
      { h: 'Delivery areas', body: <p>We aim to ship across India. Delivery to certain remote locations may take longer or may not be available.</p> },
      { h: 'Processing time', body: <p>Orders are typically processed within a few business days of confirmation. Bulk and corporate orders follow timelines agreed at the time of order.</p> },
      { h: 'Shipping charges', body: <p>Indicative charges: a flat fee of {formatINR(SITE.flatShipping)} on orders below {formatINR(SITE.freeShippingThreshold)}, and free shipping on orders of {formatINR(SITE.freeShippingThreshold)} and above. Final charges will be shown at checkout.</p> },
      { h: 'Tracking', body: <p>Once your order is dispatched, tracking details will be shared via email, SMS or WhatsApp where available.</p> },
      { h: 'Damaged deliveries', body: <p>If your order arrives damaged, please contact us within 48 hours of delivery with photographs of the package and product so we can help.</p> },
      { h: 'Questions', body: contact },
    ],
  },
  'return-policy': {
    slug: 'return-policy',
    title: 'Return & Refund Policy',
    intro: 'We want you to love your PADIPS products. If something isn’t right, here is how returns and refunds work. Final timelines will be confirmed when online ordering launches.',
    sections: [
      { h: 'Eligibility', body: <ul><li>Products must be unused and in their original condition and packaging.</li><li>Return requests should be raised within 7 days of delivery.</li><li>Personalised or customised products and opened gift sets may not be eligible for return unless damaged or defective.</li></ul> },
      { h: 'Natural variation', body: <p>Products made with natural materials such as Areca palm sheaths may show variations in tone, grain and texture. These are part of the product’s character and are not considered defects.</p> },
      { h: 'How to request a return', body: <p>Contact us with your order details and the reason for return. Our team will guide you through the next steps.</p> },
      { h: 'Refunds', body: <p>Once a returned product is received and inspected, approved refunds will be processed to the original payment method within a reasonable period. Shipping charges may be non-refundable.</p> },
      { h: 'Exchanges', body: <p>Where possible, we are happy to exchange products for the same or a different item, subject to availability.</p> },
      { h: 'Contact us', body: <>{contact}<p>See also our <Link to="/shipping-policy">Shipping Policy</Link>.</p></> },
    ],
  },
};
