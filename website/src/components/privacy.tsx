
// src/pages/PrivacyPolicyPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';

const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Container */}
      <div className="container mx-auto px-4 py-12 md:py-16">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-semibold text-gray-800">Privacy Policy</h1>
          <Link
            to="/"
            className="text-[#2BA8D1] hover:text-[#1A9379] transition-colors"
          >
            Back to Home
          </Link>
        </div>

        {/* Content */}
        <div className="prose max-w-none text-gray-700">
          <p className="text-sm text-gray-500">
            <strong>Last Updated:</strong> September 13, 2025
          </p>

          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">1. Introduction</h2>
              <p>
                Welcome to Washlink ("we," "us," or "our"). We are committed to protecting the privacy and security of your personal information. This Privacy Policy describes how we collect, use, share, and protect your personal data when you use our website (https://washlink.et/), mobile application, or any of our laundry and dry cleaning services (collectively, the "Services"). By using our Services, you agree to the collection and use of information in accordance with this policy.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">2. Information We Collect</h2>
              <p className="mb-2">
                We collect information that you provide directly to us and information that is automatically collected when you use our Services.
              </p>
              <h3 className="font-semibold text-gray-800">a. Information You Provide to Us:</h3>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li><strong>Account Information:</strong> When you create an account, we collect your full name, email address, phone number, and a password.</li>
                <li><strong>Order Information:</strong> When you place an order, we collect service details (e.g., type of clothing, service selected), special instructions, and your physical address for pickup and delivery.</li>
                <li><strong>Payment Information:</strong> To process payments, we collect payment card information. This is securely transmitted directly to our third-party payment processor and is not stored on our servers.</li>
                <li><strong>Communications:</strong> When you contact our customer support or provide feedback, we collect the information you provide in your messages.</li>
              </ul>
              <h3 className="font-semibold text-gray-800 mt-4">b. Information We Collect Automatically:</h3>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li><strong>Usage Data:</strong> We collect information about how you interact with our website, such as pages visited, features used, and time of visits.</li>
                <li><strong>Device and Connection Information:</strong> We collect your IP address, browser type, operating system, and device identifiers.</li>
                <li><strong>Cookies and Tracking Technologies:</strong> We use cookies to track activity on our website, keep you logged in, and remember your preferences.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">3. How We Use Your Information</h2>
              <p>We use the information we collect to:</p>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li>Provide and manage our Services, including processing orders and scheduling pickups/deliveries.</li>
                <li>Process payments securely.</li>
                <li>Communicate with you regarding your orders, support requests, and promotional offers (which you can opt-out of).</li>
                <li>Improve our website and services by analyzing usage trends.</li>
                <li>Prevent fraud and ensure the security of our platform.</li>
                <li>Comply with applicable Ethiopian laws and legal obligations.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">4. How We Share Your Information</h2>
              <p>We do not sell or rent your personal data. We may share your information with:</p>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li><strong>Service Providers:</strong> Third-party partners who perform services on our behalf, like payment processing and delivery logistics.</li>
                <li><strong>Legal Requirements:</strong> If required by law or to protect the rights and safety of our company, our users, or others.</li>
                <li><strong>Business Transfers:</strong> In case of a merger, acquisition, or sale of assets, your information may be transferred.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">5. Data Security</h2>
              <p>
                We implement appropriate technical and organizational security measures to protect your personal information from unauthorized access, use, or destruction. However, no method of transmission over the Internet is 100% secure.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">6. Data Retention</h2>
              <p>
                We will retain your personal information only for as long as is necessary for the purposes set out in this policy and to comply with our legal obligations.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">7. Your Rights and Choices</h2>
              <p>
                You may access and update your account information by logging in. You can also opt-out of marketing communications by using the "unsubscribe" link in our emails. You may request the deletion of your account by contacting us, subject to legal requirements.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">8. Children's Privacy</h2>
              <p>
                Our Services are not intended for use by individuals under the age of 18. We do not knowingly collect personal information from children.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">9. Changes to This Privacy Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last Updated" date.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-2 text-gray-800">10. Contact Us</h2>
              <p>
                If you have any questions or concerns about this Privacy Policy, please contact us at:
              </p>
              <div className="mt-2 p-4 bg-gray-50 rounded-md">
                <strong>Washlink Ethiopia</strong><br />
                Email: privacy@washlink.et<br />
                Address: [Enter Your Physical Business Address]
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center rounded-md bg-[#2BA8D1] px-4 py-2 text-white hover:bg-[#1A9379] transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
