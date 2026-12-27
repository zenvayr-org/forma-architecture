import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy", description: "Forma Architecture demonstration privacy notice." };
const sections: [string, string[]][] = [
  ["Demonstration notice", [
    "Forma Architecture is a concept portfolio website created by ZENVAYR. This privacy notice is a demonstration document and must be reviewed by a qualified professional before any commercial launch.",
    "In this frontend demonstration, form submissions are simulated in your browser. No inquiry, quotation or uploaded image is sent to a server or emailed to a real company.",
  ]],
  ["Information a live version would collect", [
    "Contact inquiries: your name, email address, optional phone number, project location and message, used only to respond to your inquiry.",
    "Quote requests: project type, location, size, finish level, timeline and contact details, used to prepare a preliminary estimate and follow up.",
    "Uploaded reference images: used only to understand your project during consultation, and deleted on request.",
  ]],
  ["Browser storage", [
    "A live version may store your quotation progress and preferences in your browser (local storage or cookies) so you can resume later. This demonstration may store interface preferences only.",
    "You can clear this data at any time through your browser settings.",
  ]],
  ["Consent and your choices", [
    "We would only contact you about your inquiry or quotation, and only with your consent. Marketing emails would always be opt-in with a one-click unsubscribe.",
    "You may request access, correction or deletion of your information at any time via the contact page.",
  ]],
  ["Preliminary estimates", [
    "Estimates produced by the quotation calculator are illustrative and preliminary. They are not a binding offer and final pricing requires a site visit and detailed specification.",
  ]],
];
export default function PrivacyPage() {
  return (
    <section className="shell max-w-3xl pb-24 pt-36 md:pt-48">
      <p className="eyebrow">Legal — demonstration</p>
      <h1 className="display mt-5 text-[clamp(2.8rem,8vw,5rem)]">Privacy notice</h1>
      {sections.map(([title, paras]) => (
        <div key={title} className="mt-12">
          <h2 className="display text-3xl">{title}</h2>
          {paras.map((p) => <p key={p} className="mt-4 leading-relaxed text-muted">{p}</p>)}
        </div>
      ))}
    </section>
  );
}
