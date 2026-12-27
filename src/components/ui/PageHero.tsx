import Image from "next/image";
import Link from "next/link";
export default function PageHero({eyebrow,title,text,image,alt,note}:{eyebrow:string;title:string;text:string;image:string;alt:string;note?:string}){
  return (<>
    <section className="relative flex min-h-[72svh] items-end overflow-hidden bg-charcoal text-white">
      <Image src={image} alt={alt} fill priority sizes="100vw" className="object-cover"/>
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/30" aria-hidden/>
      <div className="shell relative pb-16 pt-40 md:pb-24">
        <p className="eyebrow !text-white/70">{eyebrow}</p>
        <h1 className="display mt-5 max-w-4xl text-[clamp(3rem,8vw,6.5rem)]">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-white/85">{text}</p>
        <div className="mt-8 flex flex-wrap gap-4"><Link href="/quote" className="btn btn-primary">Get a quote</Link><Link href="/" className="btn btn-outline">Back to homepage</Link></div>
      </div>
    </section>
    {note&&<section className="shell py-16 md:py-24"><p className="max-w-3xl text-lg text-muted">{note}</p></section>}
  </>);
}
