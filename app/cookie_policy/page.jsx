import LegalPage from "../components/LegalPage";

export const metadata = { title: "Cookie Policy" };

export default function CookiePolicy() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro="At GamesFlex, we use cookies to enhance your experience, improve website performance, and analyze user behavior. By continuing to use our website, you agree to the use of cookies as outlined below."
      items={[
        { term: "What Are Cookies?", text: "Cookies are small data files stored on your device that help us recognize you and provide personalized services." },
        { term: "Types of Cookies", text: "We use both session and persistent cookies to remember your preferences and improve your browsing experience." },
        { term: "Third-Party Cookies", text: "Some cookies are set by third-party services (e.g., analytics, social media) to provide additional functionality." },
        { term: "Managing Cookies", text: "You can adjust your browser settings to block or delete cookies, but some website features may not function properly." },
      ]}
      contactLabel="For more details, contact us at"
      contactEmail="cookies@gamesflex.com"
    />
  );
}
