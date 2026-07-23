import type { Metadata } from 'next'
import Link from 'next/link'
import { getProBrand } from '@/lib/pro/brand'
import { getHairSalesPrivacyPolicy } from '@/lib/pro/privacy-policy'

const brand = getProBrand()

export const metadata: Metadata = {
  title: `Política de Privacidade · ${brand.name}`,
  description: `Como o ${brand.name} trata dados pessoais (LGPD).`,
}

export default function ProPrivacidadePage() {
  const policy = getHairSalesPrivacyPolicy()

  return (
    <div className="min-h-dvh bg-[radial-gradient(120%_80%_at_50%_-10%,#fff6e8_0%,#f7f3ec_45%,#f3eee6_100%)] text-foreground">
      <header className="border-b border-border/70 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/pro/login" className="font-serif text-xl font-bold tracking-tight">
            {policy.brandName}
          </Link>
          <Link
            href="/pro/login"
            className="text-sm font-semibold text-gold-strong underline-offset-2 hover:underline"
          >
            Voltar ao app
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-muted">Legal</p>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Política de Privacidade
        </h1>
        <p className="mt-3 text-sm font-medium text-muted">
          Última atualização: {policy.lastUpdated}
        </p>
        <p className="mt-6 text-base font-medium leading-relaxed text-muted">
          Documento aplicável ao produto {policy.brandName} (app do profissional). Em caso de
          conflito com materiais de marketing, prevalece esta política.
        </p>

        <div className="mt-10 flex flex-col gap-10">
          {policy.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="font-serif text-2xl font-bold tracking-tight">{section.title}</h2>
              <div className="mt-3 flex flex-col gap-3">
                {section.paragraphs.map((p) => (
                  <p key={p.slice(0, 48)} className="text-sm font-medium leading-relaxed text-foreground/90">
                    {p}
                  </p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm font-medium leading-relaxed text-foreground/90">
                  {section.bullets.map((item) => (
                    <li key={item.slice(0, 64)}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <p className="mt-14 border-t border-border pt-6 text-xs font-medium text-muted">
          Contato LGPD:{' '}
          <a
            href={`mailto:${policy.controllerEmail}?subject=LGPD%20·%20HairSales`}
            className="font-bold text-gold-strong underline-offset-2 hover:underline"
          >
            {policy.controllerEmail}
          </a>
        </p>
      </main>
    </div>
  )
}
