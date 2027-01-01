import LegalPage from "../components/LegalPage";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="At GamesFlex, we are committed to protecting your privacy. This policy outlines how we collect, use, and safeguard your information when you interact with our platform. By using our services, you agree to the practices outlined here."
      items={[
        { term: "Information Collection", text: "We may collect your name, email, and other details for personalization and analytics." },
        { term: "Usage of Data", text: "Your data helps us provide better services, enhance user experience, and ensure security." },
        { term: "Third-Party Sharing", text: "We do not sell or share your data without consent, except when required by law." },
        { term: "Cookies", text: "We use cookies for analytics and improving our site functionality." },
      ]}
      contactLabel="For more details, please contact us at"
      contactEmail="privacy@gamesflex.com"
    />
  );
}
