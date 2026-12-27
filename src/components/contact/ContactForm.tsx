"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { submitContactInquiry } from "@/services/contact";
import { addInquiry } from "@/lib/demo-store";

const schema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  inquiryType: z.string().min(1, "Please choose an inquiry type"),
  location: z.string().optional(),
  message: z.string().min(20, "Tell us a little more (at least 20 characters)"),
  consent: z.literal(true, { message: "Please accept the privacy notice to continue" }),
});
type FormValues = z.infer<typeof schema>;
const inputCls = "w-full border border-line bg-white px-4 py-3.5 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/25 aria-[invalid=true]:border-red-500";
export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [reference, setReference] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema), defaultValues: { inquiryType: "General inquiry" },
  });
  const onSubmit = async (values: FormValues) => {
    setState("sending");
    try {
      const res = await submitContactInquiry(values);
      // eslint-disable-next-line react-hooks/purity -- browser-local demo store hydration
      addInquiry({ id: `inq-${Date.now()}`, name: values.name, email: values.email,
        phone: values.phone ?? "", projectType: values.inquiryType,
        location: values.location ?? "", budget: "Not specified",
        date: new Date().toISOString().slice(0, 10), status: "New", notes: [],
        preferences: values.message });
      setReference(res.reference); setState("success"); reset();
    } catch { setState("error"); }
  };
  if (state === "success") {
    return (
      <div className="border border-line bg-surface/60 p-10 text-center" role="status">
        <CheckCircle2 size={44} className="mx-auto text-primary-hover" />
        <h2 className="display mt-5 text-4xl">Thank you — inquiry received.</h2>
        <p className="mx-auto mt-4 max-w-md text-muted">
          This is a frontend demonstration, so your message was simulated and not emailed.
          Your demonstration reference is <strong className="text-ink">{reference}</strong>.
        </p>
        <button onClick={() => setState("idle")} className="btn btn-dark mt-8">Send another inquiry</button>
      </div>
    );
  }
  const field = (label: string, error?: string, optional = false) => (
    <span className="mb-2 flex items-baseline justify-between">
      <span className="font-medium">{label}{optional && <span className="ml-2 text-sm font-normal text-muted">optional</span>}</span>
      {error && <span role="alert" className="text-sm text-red-600">{error}</span>}
    </span>
  );
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">{field("Full name", errors.name?.message)}
          <input {...register("name")} autoComplete="name" aria-invalid={!!errors.name} className={inputCls} placeholder="Your name" /></label>
        <label className="block">{field("Email address", errors.email?.message)}
          <input {...register("email")} type="email" autoComplete="email" aria-invalid={!!errors.email} className={inputCls} placeholder="you@example.com" /></label>
        <label className="block">{field("Phone number", errors.phone?.message, true)}
          <input {...register("phone")} type="tel" autoComplete="tel" className={inputCls} placeholder="+34 600 000 000" /></label>
        <label className="block">{field("Project location", errors.location?.message, true)}
          <input {...register("location")} className={inputCls} placeholder="City, country" /></label>
      </div>
      <label className="block">{field("Inquiry type", errors.inquiryType?.message)}
        <select {...register("inquiryType")} aria-invalid={!!errors.inquiryType} className={inputCls}>
          {["General inquiry", "Architectural design", "Interior design", "Construction", "Renovation", "Collaboration"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select></label>
      <label className="block">{field("Message", errors.message?.message)}
        <textarea {...register("message")} rows={6} aria-invalid={!!errors.message} className={inputCls}
          placeholder="Tell us about your site, space or idea…" /></label>
      <label className="flex items-start gap-3">
        <input {...register("consent")} type="checkbox" aria-invalid={!!errors.consent}
          className="mt-1 h-5 w-5 shrink-0 accent-[#FF8A00]" />
        <span className="text-[15px] text-muted">
          I agree to the demonstration <a href="/privacy" className="font-medium text-ink underline decoration-primary decoration-2 underline-offset-4">privacy notice</a> and
          understand this form is simulated in the frontend demo.
          {errors.consent && <span role="alert" className="mt-1 block text-sm text-red-600">{errors.consent.message}</span>}
        </span>
      </label>
      {state === "error" && (
        <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-red-700">
          Something went wrong sending your inquiry. Please check your details and try again.
        </p>
      )}
      <button type="submit" disabled={isSubmitting || state === "sending"}
        className="btn btn-primary !px-8 !py-4 disabled:cursor-not-allowed disabled:opacity-60">
        {state === "sending" ? <><Loader2 size={18} className="animate-spin" /> Sending…</> : <><Send size={17} /> Send inquiry</>}
      </button>
      <p className="text-sm text-muted">Demonstration form — submissions are simulated and no email is sent.</p>
    </form>
  );
}
