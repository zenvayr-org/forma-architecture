import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import Reveal from "@/components/animations/Reveal";
export const metadata: Metadata = {
  title: "Contact",
  description: "Discuss your architecture, interior or construction project with Forma Architecture.",
};
export default function ContactPage() {
  return (<>
    <section className="shell pb-14 pt-36 md:pb-20 md:pt-48">
      <Reveal>
        <p className="eyebrow">Contact</p>
        <h1 className="display mt-5 max-w-4xl text-[clamp(3rem,9vw,6.5rem)]">Let’s discuss your project.</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          A site, a tired apartment, a restaurant that needs soul — tell us where you are
          starting from and we will reply with honest next steps.
        </p>
      </Reveal>
    </section>
    <section className="shell grid gap-14 pb-20 md:pb-28 lg:grid-cols-12 lg:gap-20">
      <Reveal className="lg:col-span-5">
        <div className="space-y-8">
          {[
            [MapPin, "Demonstration studio", "Carrer de la Llum 12, 07001 Palma, Mallorca (demo address)"],
            [Phone, "Phone (demo)", "+34 971 000 000"],
            [Mail, "Email (demo)", "studio@forma-architecture.example"],
            [Clock, "Working hours", "Monday–Friday, 9:00–18:00 CET"],
          ].map(([Icon, label, value]) => {
            const I = Icon as typeof MapPin;
            return (
              <div key={label as string} className="flex gap-4 border-b border-line pb-7">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface"><I size={19} className="text-primary-hover" /></span>
                <div><p className="text-sm uppercase tracking-[.16em] text-muted">{label as string}</p>
                <p className="mt-1 font-medium">{value as string}</p></div>
              </div>
            );
          })}
        </div>
        <div className="mt-10 bg-charcoal p-8 text-white">
          <h2 className="display text-3xl">Prefer a number first?</h2>
          <p className="mt-3 text-white/70">Our quotation calculator gives a preliminary estimate in about two minutes.</p>
          <Link href="/quote" className="btn btn-primary mt-6">Get a quote <ArrowRight size={17} /></Link>
        </div>
        <p className="mt-8 text-muted">
          We take on concept commissions across Spain, Italy and Portugal, and design-only
          collaborations further afield. Contact details on this page are fictional
          demonstration information.
        </p>
      </Reveal>
      <Reveal delay={.08} className="lg:col-span-7">
        <ContactForm />
      </Reveal>
    </section>
  </>);
}
