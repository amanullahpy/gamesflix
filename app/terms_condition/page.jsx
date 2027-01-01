import LegalPage from "../components/LegalPage";

export const metadata = { title: "Terms & Conditions" };

export default function TermsConditions() {
  return (
    <LegalPage
      title="Terms & Conditions"
      intro="Welcome to GameVault! By accessing or using our services, you agree to comply with the following terms and conditions. Please read them carefully."
      items={[
        { term: "Use of Services", text: "You agree to use our platform responsibly and not engage in any unlawful activities." },
        { term: "Intellectual Property", text: "All content on GameVault is owned by us or our licensors. You may not use or distribute it without permission." },
        { term: "User Accounts", text: "You are responsible for maintaining the confidentiality of your account credentials." },
        { term: "Disclaimer", text: "We are not liable for any damages arising from the use of our platform." },
      ]}
      contactLabel="For questions, contact us at"
      contactEmail="support@gamesflex.com"
    />
  );
}
