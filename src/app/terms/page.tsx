import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms", description: "Forma Architecture demonstration terms of use." };
const sections: [string, string[]][] = [
  ["Demonstration terms", [
    "Forma Architecture is a concept portfolio website created by ZENVAYR to demonstrate web development capabilities. The company, projects, people, prices and contact details shown are fictional demonstration content.",
    "These terms are a demonstration document and must be reviewed by a qualified professional before any commercial launch.",
  ]],
  ["Preliminary estimates", [
    "Quotation calculator results are preliminary, illustrative estimates based on the options you select. They are not a binding quotation, contract or guarantee of final cost.",
    "Final pricing for any real project requires a site visit, measured survey and detailed specification agreed in writing.",
  ]],
  ["Concept projects and imagery", [
    "Projects shown are concept demonstrations. Imagery is supplied for this portfolio and must not be reused commercially without permission from its owners.",
    "Before-and-after views are concept visualizations of the same space, clearly labelled as such.",
  ]],
  ["Simulated submissions", [
    "Contact and quotation forms in this frontend demonstration are simulated. Submitting a form does not create a contract, booking or obligation for either party, and no email is delivered.",
  ]],
  ["Acceptable use", [
    "You may browse this demonstration freely. You agree not to misuse the site, attempt to disrupt it, or present its fictional content as a real company’s credentials.",
  ]],
];
export default function TermsPage() {
  return (
    <section className="shell max-w-3xl pb-24 pt-36 md:pt-48">
      <p className="eyebrow">Legal — demonstration</p>
      <h1 className="display mt-5 text-[clamp(2.8rem,8vw,5rem)]">Terms of use</h1>
      {sections.map(([title, paras]) => (
        <div key={title} className="mt-12">
          <h2 className="display text-3xl">{title}</h2>
          {paras.map((p) => <p key={p} className="mt-4 leading-relaxed text-muted">{p}</p>)}
        </div>
      ))}
    </section>
  );
}
