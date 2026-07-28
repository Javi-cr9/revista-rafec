import { getEditorialCommittee, VISUALS } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'
import { useContent } from '@/i18n/useContent'
import { PageHero } from '@/components/ui/PageHero'
import { SeoHead } from '@/seo/SeoHead'
import { organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'
import { motion } from 'framer-motion'
import { revealTransition, staggerViewport } from '@/utils/motion'

export function AboutPage() {
  const { t } = useLanguage()
  const content = useContent()
  const committee = getEditorialCommittee()

  return (
    <>
      <SeoHead
        title={pageTitle(t.pages.about.title)}
        description={truncateDescription(t.pages.about.subtitle)}
        path="/sobre-el-projecte"
        image={VISUALS.about}
        jsonLd={[organizationSchema()]}
      />
      <PageHero
        label={t.pages.about.team}
        title={t.pages.about.title}
        subtitle={t.pages.about.subtitle}
        image={VISUALS.about}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 space-y-8 text-lg leading-relaxed text-ink bg-paper">
        <p>{content.about.p1}</p>
        <p className="text-ink-muted font-ui font-light">{content.about.p2}</p>
        <p className="text-ink-muted font-ui font-light">{content.about.p3}</p>

        <section className="pt-12 border-t border-paper-dark">
          <span className="label-caps text-accent block mb-8">{t.pages.about.team}</span>
          <h2 className="font-display text-4xl font-semibold mb-12">{t.pages.about.committee}</h2>
          <div className="grid sm:grid-cols-2 gap-10">
            {committee.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={staggerViewport}
                transition={revealTransition(i)}
                className="premium-card rounded-2xl p-6 text-center sm:text-left"
              >
                {member.photo && (
                  <img src={member.photo} alt={member.name} className="w-28 h-28 rounded-full object-cover mx-auto sm:mx-0 mb-5 ring-2 ring-paper-dark" />
                )}
                <h3 className="font-display text-xl font-semibold mb-2">{member.name}</h3>
                <p className="font-ui text-sm font-light text-ink-muted leading-relaxed">
                  {content.editorial[member.name]?.bio ?? member.bio}
                </p>
              </motion.div>
            ))}
          </div>
          <p className="mt-12 label-caps text-ink-muted">{t.pages.about.footer}</p>
        </section>
      </div>
    </>
  )
}
