import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { useTranslation } from 'react-i18next'
import { Header } from '../components/Header'
import { Photo } from '../components/Photo'
import { ExperienceTrail } from '../components/ExperienceTrail'
import { DestinationMap } from '../components/DestinationMap'
import { ContactForm } from '../components/ContactForm'
import { ArrowIcon } from '../components/ArrowIcon'
import type { Language } from '../i18n'
import { tiltOffset } from '../heroMotion'
import { media } from '../media'
import { speciesPhotos } from '../speciesPhotos'

const experiences = ['birding', 'photography', 'wildlife', 'private'] as const
const wildlife = ['macaw', 'anteater', 'tiriba', 'rapazinho', 'aracari', 'redMacaw', 'kingVulture', 'tapir', 'jaguar'] as const
const destinations = [
  { id: 'pantanal', species: ['jaguar', 'macaw', 'anteater'], birds: ['macaw', 'whiteFrontedWoodpecker', 'chachalaca', 'matoGrossoAntbird', 'purplishJay', 'whiteLoredSpinetail', 'fawnBreastedWren', 'yellowCollaredMacaw', 'nandayParakeet', 'redBilledScythebill', 'turquoiseFrontedParrot', 'acaua', 'curicaca'] },
  { id: 'bodoquena', species: ['tiriba', 'rapazinho', 'redMacaw'], birds: ['tiriba', 'paleCrestedWoodpecker', 'redMacaw', 'greatRufousWoodcreeper', 'greaterRhea', 'pipingGuan', 'rapazinho', 'yellowParrot', 'amazonianMotmot', 'manakin', 'kingVulture', 'whiteRumpedTanager', 'batuqueiro', 'galito', 'papaFormiga', 'picaCampo'] },
] as const
const scientificNames: Record<string, string> = {
  jaguar: 'Panthera onca', anteater: 'Myrmecophaga tridactyla',
  macaw: 'Anodorhynchus hyacinthinus', whiteFrontedWoodpecker: 'Melanerpes cactorum', chachalaca: 'Ortalis canicollis', matoGrossoAntbird: 'Cercomacra melanaria', purplishJay: 'Cyanocorax cyanomelas', whiteLoredSpinetail: 'Synallaxis albilora', fawnBreastedWren: 'Cantorchilus guarayanus', yellowCollaredMacaw: 'Primolius auricollis', nandayParakeet: 'Aratinga nenday', redBilledScythebill: 'Campylorhamphus trochilirostris', turquoiseFrontedParrot: 'Amazona aestiva',
  tiriba: 'Pyrrhura devillei', paleCrestedWoodpecker: 'Celeus lugubris', redMacaw: 'Ara chloropterus', greatRufousWoodcreeper: 'Xiphocolaptes major', greaterRhea: 'Rhea americana', pipingGuan: 'Aburria cumanensis', rapazinho: 'Nystalus striatipectus', yellowParrot: 'Alipiopsitta xanthops', amazonianMotmot: 'Momotus momota', manakin: 'Pipra fasciicauda', kingVulture: 'Sarcoramphus papa', whiteRumpedTanager: 'Cypsnagra hirundinacea',
  acaua: 'Herpetotheres cachinnans', curicaca: 'Theristicus caerulescens', batuqueiro: 'Saltatricula atricollis', galito: 'Alectrurus tricolor', papaFormiga: 'Formicivora rufa', picaCampo: 'Colaptes campestris',
}
// These are regions with documented occurrence, not claims of endemism.
const speciesRegions = {
  jaguar: ['pantanal'],
  macaw: ['pantanal', 'bodoquena'],
  anteater: ['pantanal'],
  tiriba: ['bodoquena'],
  rapazinho: ['bodoquena'],
  aracari: ['pantanal', 'bodoquena'],
  redMacaw: ['pantanal', 'bodoquena'],
  tapir: ['pantanal'],
  kingVulture: ['bodoquena'],
} as const

const speciesLinks: Record<string, string> = {
  jaguar: 'https://www.inaturalist.org/taxa/41970',
  macaw: 'https://www.wikiaves.com.br/wiki/arara-azul',
  anteater: 'https://www.inaturalist.org/taxa/47107',
  redMacaw: 'https://www.wikiaves.com.br/wiki/arara-vermelha',
  tiriba: 'https://www.wikiaves.com.br/wiki/tiriba-fogo',
  rapazinho: 'https://www.wikiaves.com.br/wiki/rapazinho-do-chaco',
  jabiru: 'https://www.wikiaves.com.br/wiki/tuiuiu',
  spoonbill: 'https://www.wikiaves.com.br/wiki/colhereiro',
  marshDeer: 'https://www.inaturalist.org/taxa/42228',
  giantOtter: 'https://www.inaturalist.org/taxa/41845',
  capybara: 'https://www.inaturalist.org/taxa/74442',
  manakin: 'https://www.wikiaves.com.br/wiki/uirapuru-laranja',
  foliageGleaner: 'https://www.wikiaves.com.br/wiki/cisqueiro-do-rio',
  yellowParrot: 'https://www.wikiaves.com.br/wiki/papagaio-galego',
  pipingGuan: 'https://www.wikiaves.com.br/wiki/jacutinga-de-garganta-azul',
  chachalaca: 'https://www.wikiaves.com.br/wiki/aracua-do-pantanal',
  aracari: 'https://www.wikiaves.com.br/wiki/aracari-castanho',
  tapir: 'https://en.wikipedia.org/wiki/South_American_tapir',
  kingVulture: 'https://www.wikiaves.com.br/wiki/urubu-rei',
}

function Heading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{intro && <p className="section-intro">{intro}</p>}</div>
}

function SpeciesPhotoCredit({ species, lang }: { species: string; lang: Language }) {
  const { t } = useTranslation(undefined, { lng: lang })
  const photo = speciesPhotos[species]
  if (!photo) return null
  if (photo.photographer) return <small className="species-photo-credit">{t('destinations.vitinhoPhoto')}</small>
  if (!photo.author) return <small className="species-photo-credit">{t('destinations.teamPhoto')}</small>
  return <small className="species-photo-credit">{t('destinations.photoCredit')}: <a href={photo.source} target="_blank" rel="noopener noreferrer">{photo.author}</a> · <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a></small>
}

function SpeciesCarousel({ items, lang, flippedSpecies, setFlippedSpecies }: { items: readonly string[]; lang: Language; flippedSpecies: string | null; setFlippedSpecies: Dispatch<SetStateAction<string | null>> }) {
  const { t } = useTranslation(undefined, { lng: lang })
  const rail = useRef<HTMLUListElement>(null)
  const go = (step: number) => {
    const list = rail.current
    if (!list) return
    const first = list.children[0] as HTMLElement
    if (!first) return
    const second = list.children[1] as HTMLElement | undefined
    const distance = second ? second.offsetLeft - first.offsetLeft : first.clientWidth
    const end = list.scrollWidth - list.clientWidth
    const left = step > 0 ? (list.scrollLeft >= end - 2 ? 0 : Math.min(end, list.scrollLeft + distance)) : (list.scrollLeft <= 2 ? end : Math.max(0, list.scrollLeft - distance))
    list.scrollTo({ left, behavior: 'smooth' })
  }
  return <div className="bird-carousel destination-species">
    <div className="bird-carousel-heading"><div><p className="destination-species-label">{t('destinations.speciesLabel')}</p><p className="destination-flip-guide"><span aria-hidden="true"><ArrowIcon direction="rotate" /></span>{t('flipCard.guide')}</p></div><div className="bird-carousel-controls"><span>{String(items.length).padStart(2, '0')} {t('destinations.birdCount')}</span><button type="button" aria-label={t('destinations.previousBird')} onClick={() => go(-1)}><ArrowIcon direction="left" /></button><button type="button" aria-label={t('destinations.nextBird')} onClick={() => go(1)}><ArrowIcon direction="right" /></button></div></div>
    <ul className="bird-gallery" ref={rail}>{items.map(item => {
      const name = item === 'jaguar' || item === 'anteater' ? t(`highlights.${item}`) : t(`birds.${item}`).split(' · ')[0]
      return <li key={item} className={`species-${item}`}>
      <button className="destination-species-flip" type="button" aria-pressed={flippedSpecies === item} aria-label={t(flippedSpecies === item ? 'flipCard.close' : 'flipCard.open', { species: name, fact: t(`flipCard.facts.${item}`) })} onClick={() => setFlippedSpecies(current => current === item ? null : item)}>
        <span className="destination-flip-inner">
          <span className="destination-flip-front"><img src={speciesPhotos[item]?.src ?? media[item].src ?? undefined} alt="" loading="lazy" decoding="async" /><span className="destination-flip-cue" aria-hidden="true"><ArrowIcon direction="rotate" /> {t('flipCard.cue')}</span></span>
          <span className="destination-flip-back" aria-hidden={flippedSpecies !== item}><span className="destination-flip-eyebrow">{t('flipCard.curiosity')}</span><strong>{name}</strong><span className="destination-flip-fact">{t(`flipCard.facts.${item}`)}</span><span className="destination-flip-return"><ArrowIcon direction="rotate-back" /> {t('flipCard.return')}</span></span>
        </span>
      </button>
      <a className="bird-card-copy" href={speciesPhotos[item]?.wiki ?? speciesLinks[item]} target="_blank" rel="noopener noreferrer"><strong>{name}</strong><i>{scientificNames[item]}</i><span className="bird-card-link">{t('destinations.openSpecies')} <ArrowIcon /></span></a>
      <SpeciesPhotoCredit species={item} lang={lang} />
    </li>})}</ul>
  </div>
}

export function Landing({ lang }: { lang: Language }) {
  const { t } = useTranslation(undefined, { lng: lang })
  const hero = useRef<HTMLElement>(null)
  const lightbox = useRef<HTMLDialogElement>(null)
  const wildlifeTrigger = useRef<HTMLButtonElement>(null)
  const [activeWildlife, setActiveWildlife] = useState<number | null>(null)
  const [featuredWildlife, setFeaturedWildlife] = useState(0)
  const [activeDestination, setActiveDestination] = useState<'pantanal' | 'bodoquena'>('pantanal')
  const [flippedSpecies, setFlippedSpecies] = useState<string | null>(null)
  useEffect(() => {
    const selectHash = () => {
      if (window.location.hash === '#destination-bodoquena') setActiveDestination('bodoquena')
      if (window.location.hash === '#destination-pantanal') setActiveDestination('pantanal')
    }
    window.addEventListener('hashchange', selectHash)
    selectHash()
    return () => window.removeEventListener('hashchange', selectHash)
  }, [])
  useEffect(() => {
    if (activeWildlife === null) return
    const dialog = lightbox.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const step = event.key === 'ArrowRight' ? 1 : -1
      setActiveWildlife(index => index === null ? null : (index + step + wildlife.length) % wildlife.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [activeWildlife])
  useEffect(() => {
    const section = hero.current
    const photo = section?.querySelector<HTMLImageElement>('.hero-photo img')
    const foliage = section?.querySelector<HTMLImageElement>('.hero-foreground img')
    if (!section || !photo) return
    const desktop = window.matchMedia('(min-width: 801px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const update = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const offset = desktop.matches && !reducedMotion.matches
          ? Math.min(100, Math.max(0, -section.getBoundingClientRect().top * 0.18))
          : 0
        photo.style.setProperty('--hero-scroll', `${offset}px`)
        foliage?.style.setProperty('--hero-scroll', `${Math.min(140, offset * 1.4)}px`)
      })
    }
    window.addEventListener('scroll', update, { passive: true })
    desktop.addEventListener('change', update)
    reducedMotion.addEventListener('change', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      desktop.removeEventListener('change', update)
      reducedMotion.removeEventListener('change', update)
      cancelAnimationFrame(frame)
      photo.style.removeProperty('--hero-scroll')
      foliage?.style.removeProperty('--hero-scroll')
    }
  }, [])
  useEffect(() => {
    const photo = hero.current?.querySelector<HTMLImageElement>('.hero-photo img')
    if (!photo || !window.isSecureContext || !window.DeviceOrientationEvent) return
    const orientation = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> }
    const mobile = window.matchMedia('(max-width: 800px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let startingBeta: number | null = null
    let startingGamma: number | null = null
    const reset = () => {
      startingBeta = startingGamma = null
      photo.style.removeProperty('--hero-x')
      photo.style.removeProperty('--hero-y')
    }
    const onOrientation = ({ beta, gamma }: DeviceOrientationEvent) => {
      if (beta === null || gamma === null || !Number.isFinite(beta) || !Number.isFinite(gamma) || document.hidden || !mobile.matches || reducedMotion.matches) return
      startingBeta ??= beta
      startingGamma ??= gamma
      const rotation = (window.screen.orientation?.angle ?? 0) * Math.PI / 180
      const x = gamma - startingGamma
      const y = beta - startingBeta
      const horizontal = tiltOffset(x * Math.cos(rotation) + y * Math.sin(rotation))
      const vertical = tiltOffset(y * Math.cos(rotation) - x * Math.sin(rotation))
      photo.style.setProperty('--hero-x', `${horizontal}px`)
      photo.style.setProperty('--hero-y', `${vertical}px`)
    }
    window.addEventListener('deviceorientation', onOrientation)
    const requestPermission = () => { void orientation.requestPermission?.().catch(() => {}) }
    let requestedOnGesture = false
    const requestOnGesture = () => {
      if (requestedOnGesture) return
      requestedOnGesture = true
      requestPermission()
    }
    if (orientation.requestPermission && mobile.matches && !reducedMotion.matches) {
      requestPermission()
      document.addEventListener('pointerup', requestOnGesture, { once: true })
      document.addEventListener('touchend', requestOnGesture, { once: true })
    }
    window.screen.orientation?.addEventListener('change', reset)
    document.addEventListener('visibilitychange', reset)
    mobile.addEventListener('change', reset)
    reducedMotion.addEventListener('change', reset)
    return () => {
      window.removeEventListener('deviceorientation', onOrientation)
      document.removeEventListener('pointerup', requestOnGesture)
      document.removeEventListener('touchend', requestOnGesture)
      window.screen.orientation?.removeEventListener('change', reset)
      document.removeEventListener('visibilitychange', reset)
      mobile.removeEventListener('change', reset)
      reducedMotion.removeEventListener('change', reset)
      reset()
    }
  }, [])
  const whatsapp = (operator = false) => `https://wa.me/5567998260643?text=${encodeURIComponent(t(operator ? 'contact.whatsappOperator' : 'contact.whatsappMessage'))}`
  const { id: destinationId, species: destinationSpecies, birds: destinationBirds } = destinations[activeDestination === 'pantanal' ? 0 : 1]
  const selectDestination = (region: 'pantanal' | 'bodoquena') => { setActiveDestination(region); setFlippedSpecies(null) }

  return <>
    <Header lang={lang} />
    <main id="top">
      <section className="hero" aria-labelledby="hero-title" ref={hero}>
        <div className="hero-layout">
          <div className="hero-copy"><div className="hero-content">
            <img className="hero-logo" src={media.logoLight.src ?? undefined} alt="" />
            <p className="eyebrow">{t('hero.eyebrow')}</p>
            <h1 id="hero-title">{t('hero.title')}</h1>
            <p className="hero-intro">{t('hero.intro')}</p>
            <div className="hero-actions"><a className="button button-primary" href="#contact">{t('hero.contact')} <ArrowIcon /></a><a className="button button-outline-dark" href="#experiences">{t('hero.explore')}</a></div>
          </div></div>
          <Photo image="hero" alt={t('hero.photo')} className="hero-photo" eager />
          <div className="hero-foreground" aria-hidden="true"><Photo image="hero" alt="" className="hero-photo-foreground" /></div>
        </div>
        <a className="scroll-cue" href="#about">{t('hero.scroll')} <ArrowIcon direction="down" /></a>
      </section>

      <section id="about" className="section about-section">
        <div className="container about-grid">
          <div className="about-image-wrap"><Photo image="vitinho" alt={t('about.photo')} className="about-photo" /><span className="image-caption">01 / {t('about.note')}</span></div>
          <div className="about-copy"><Heading eyebrow={t('about.eyebrow')} title={t('about.title')} /><p>{t('about.p1')}</p><p>{t('about.p2')}</p><p>{t('about.p3')}</p><a className="text-link" href="#ronald">{t('about.readRonald')} <ArrowIcon /></a><div className="fact-list"><span>{t('about.years')}</span><span>{t('about.training')}</span><span>{t('about.focus')}</span></div></div>
        </div>
        <div className="container about-archive" aria-label={t('about.archiveTitle')}>
          <div className="about-archive-intro"><span className="eyebrow">{t('about.archiveEyebrow')}</span><h3>{t('about.archiveTitle')}</h3></div>
          <div className="about-archive-grid">{(['archiveYoung', 'archiveTractor', 'archiveScope', 'archiveField'] as const).map((image, index) => <figure key={image}><Photo image={image} alt={t(`about.archiveAlt${index + 1}`)} /><figcaption><span>0{index + 1}</span>{t(`about.archiveCaption${index + 1}`)}</figcaption></figure>)}</div>
        </div>
      </section>

      <section id="destinations" className="section destinations-section dark-section">
        <div className="container">
          <Heading eyebrow={t('destinations.eyebrow')} title={t('destinations.title')} intro={t('destinations.intro')} />
          <div className="destination-tabs" role="tablist" aria-label={t('destinations.tabsLabel')} onKeyDown={(event) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
            event.preventDefault()
            const next = event.key === 'Home' || event.key === 'End' ? (event.key === 'Home' ? 'pantanal' : 'bodoquena') : (activeDestination === 'pantanal' ? 'bodoquena' : 'pantanal')
            setActiveDestination(next)
            setFlippedSpecies(null)
            document.getElementById(`destination-${next}`)?.focus()
          }}>
            {destinations.map(({ id }, index) => <button id={`destination-${id}`} className={activeDestination === id ? 'is-active' : ''} role="tab" aria-selected={activeDestination === id} aria-controls="destination-panel" tabIndex={activeDestination === id ? 0 : -1} type="button" key={id} onClick={() => selectDestination(id)}><span>0{index + 1}</span>{t(`destinations.${id}`)}</button>)}
          </div>
          <div className="destination-grid">
            <article className="destination" id="destination-panel" role="tabpanel" aria-labelledby={`destination-${destinationId}`}>
              <div className="destination-intro">
              <div className="destination-map-column"><DestinationMap region={destinationId} title={t(`destinations.${destinationId}`)} onSelectRegion={selectDestination} /><p className="destination-map-scale-note">{t('destinations.mapScaleNote')}</p></div>
              <div className="destination-copy">
                <div className="destination-meta"><span>0{destinationId === 'pantanal' ? 1 : 2} / Mato Grosso do Sul</span><span>{t(`destinations.${destinationId}Biome`)}</span></div>
                <h3>{t(`destinations.${destinationId}`)}</h3>
                <p>{t(`destinations.${destinationId}Text`)}</p>
                <p>{t(`destinations.${destinationId}Text2`)}</p>
              </div>
              </div>
              <SpeciesCarousel key={destinationId} items={[...new Set([...destinationSpecies, ...destinationBirds])]} lang={lang} flippedSpecies={flippedSpecies} setFlippedSpecies={setFlippedSpecies} />
            </article>
          </div>
          <p className="destination-note">{t('destinations.speciesNote')}</p>
        </div>
      </section>

      <section id="experiences" className="section experiences-section">
        <div className="container"><Heading eyebrow={t('experiences.eyebrow')} title={t('experiences.title')} intro={t('experiences.intro')} /><ExperienceTrail>
          {experiences.map((item, index) => <article className="experience" key={item}><span className="experience-number">0{index + 1}</span><div><h3>{t(`experiences.${item}`)}</h3><p>{t(`experiences.${item}Text`)}</p></div><Photo image={item} alt={t(`experiences.${item}Photo`)} /></article>)}
        </ExperienceTrail>
        <div className="experience-plans">
          <div className="experience-plans-heading"><p className="eyebrow">{t('experiences.durationEyebrow')}</p><h3>{t('experiences.durationTitle')}</h3></div>
          <div className="duration-grid">
            <article className="duration-card"><Photo image="shortJourney" alt="" /><div className="duration-card-content"><span className="duration-days"><strong>01—02</strong> {t('experiences.days')}</span><div><h4>{t('experiences.short')}</h4><p>{t('experiences.shortText')}</p><a href="#contact">{t('experiences.planTrip')} <ArrowIcon /></a></div></div></article>
            <article className="duration-card"><Photo image="galleryTwo" alt="" /><div className="duration-card-content"><span className="duration-days"><strong>05—06</strong> {t('experiences.days')}</span><div><h4>{t('experiences.extended')}</h4><p>{t('experiences.extendedText')}</p><a href="#contact">{t('experiences.planTrip')} <ArrowIcon /></a></div></div></article>
          </div>
        </div>
        <div className="package-details"><div className="package-details-intro"><span className="eyebrow">{t('experiences.packageEyebrow')}</span><h3>{t('experiences.includedTitle')}</h3><p>{t('experiences.includedIntro')}</p></div><ul>{['guide', 'privateTours', 'lodging', 'transport', 'insurance', 'authentic'].map((item, index) => <li key={item}><span>0{index + 1}</span>{t(`experiences.included.${item}`)}</li>)}</ul></div>
        <div className="experience-next"><p>{t('experiences.otherDestinations')}</p><a href="#contact">{t('experiences.askUs')} <ArrowIcon /></a></div>
        <p className="fine-print">{t('experiences.note')}</p></div>
      </section>

      <section id="wildlife" className="section wildlife-section dark-section">
        <div className="container"><Heading eyebrow={t('highlights.eyebrow')} title={t('highlights.title')} intro={t('highlights.intro')} /><div className="wildlife-showcase" id={`species-${wildlife[featuredWildlife]}`}>
          <button className={`wildlife-feature wildlife-${featuredWildlife}`} type="button" aria-label={t('highlights.open', { species: t(`highlights.${wildlife[featuredWildlife]}`) })} onClick={(event) => { wildlifeTrigger.current = event.currentTarget; setActiveWildlife(featuredWildlife) }}><Photo key={featuredWildlife} image={wildlife[featuredWildlife]} alt="" /><span className="wildlife-feature-shade" aria-hidden="true" /><span className="wildlife-feature-copy"><small>{String(featuredWildlife + 1).padStart(2, '0')} / {String(wildlife.length).padStart(2, '0')} · {t('highlights.eyebrow')}</small><strong>{t(`highlights.${wildlife[featuredWildlife]}`)}</strong><span>{t('highlights.galleryHint')} <ArrowIcon /></span></span><span className="wildlife-zoom" aria-hidden="true"><ArrowIcon /></span></button>
          <div className="wildlife-showcase-nav"><button type="button" aria-label={t('highlights.previous')} onClick={() => setFeaturedWildlife(index => (index - 1 + wildlife.length) % wildlife.length)}><ArrowIcon direction="left" /></button><button type="button" aria-label={t('highlights.next')} onClick={() => setFeaturedWildlife(index => (index + 1) % wildlife.length)}><ArrowIcon direction="right" /></button></div>
          <div className="wildlife-showcase-meta"><div className="wildlife-places" aria-label={t('highlights.regions')}>{speciesRegions[wildlife[featuredWildlife]].map(region => <a href={`#destination-${region}`} onClick={() => setActiveDestination(region)} key={region}>{t(`destinations.${region}`)}</a>)}<a href={speciesLinks[wildlife[featuredWildlife]]} target="_blank" rel="noopener noreferrer">{t('highlights.info')} <ArrowIcon /></a></div>{(speciesPhotos[wildlife[featuredWildlife]]?.author || speciesPhotos[wildlife[featuredWildlife]]?.photographer) && <SpeciesPhotoCredit species={wildlife[featuredWildlife]} lang={lang} />}</div>
          <div className="wildlife-filmstrip" role="group" aria-label={t('highlights.galleryHint')}>{wildlife.map((item, index) => <button type="button" className={featuredWildlife === index ? 'is-active' : ''} aria-label={t('highlights.select', { species: t(`highlights.${item}`) })} aria-pressed={featuredWildlife === index} onClick={(event) => { setFeaturedWildlife(index); event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }) }} key={item}><img src={media[item].src ?? undefined} srcSet={media[item].srcSet} sizes="(max-width: 600px) 95px, 145px" alt="" loading="lazy" /><span>{t(`highlights.${item}`)}</span></button>)}</div>
        </div></div>
      </section>

      <dialog className="wildlife-lightbox" ref={lightbox} aria-label={t('highlights.viewerLabel')} onClose={() => { if (activeWildlife !== null) setFeaturedWildlife(activeWildlife); setActiveWildlife(null); wildlifeTrigger.current?.focus() }} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        {activeWildlife !== null && <div className="wildlife-lightbox-panel">
          <div className="wildlife-lightbox-top"><span>{t('highlights.eyebrow')}</span><button type="button" className="wildlife-lightbox-close" aria-label={t('highlights.close')} onClick={() => lightbox.current?.close()}>×</button></div>
          <div className="wildlife-lightbox-stage">
            <button type="button" className="wildlife-lightbox-arrow" aria-label={t('highlights.previous')} onClick={() => setActiveWildlife(index => index === null ? null : (index - 1 + wildlife.length) % wildlife.length)}><ArrowIcon direction="left" /></button>
            <img src={media[wildlife[activeWildlife]].src ?? undefined} srcSet={media[wildlife[activeWildlife]].srcSet} sizes="100vw" alt={t(`highlights.${wildlife[activeWildlife]}`)} />
            <button type="button" className="wildlife-lightbox-arrow" aria-label={t('highlights.next')} onClick={() => setActiveWildlife(index => index === null ? null : (index + 1) % wildlife.length)}><ArrowIcon direction="right" /></button>
          </div>
          <div className="wildlife-lightbox-bottom"><div><span className="wildlife-lightbox-count">0{activeWildlife + 1} / 0{wildlife.length}</span><h2>{t(`highlights.${wildlife[activeWildlife]}`)}</h2><p>{speciesRegions[wildlife[activeWildlife]].map(region => t(`destinations.${region}`)).join(' · ')}</p>{speciesPhotos[wildlife[activeWildlife]]?.author && <SpeciesPhotoCredit species={wildlife[activeWildlife]} lang={lang} />}</div><div className="wildlife-lightbox-thumbs">{wildlife.map((item, index) => <button type="button" className={index === activeWildlife ? 'is-active' : ''} aria-label={t('highlights.open', { species: t(`highlights.${item}`) })} aria-current={index === activeWildlife ? 'true' : undefined} onClick={() => setActiveWildlife(index)} key={item}><img src={media[item].src ?? undefined} srcSet={media[item].srcSet} sizes="58px" alt="" /></button>)}</div></div>
        </div>}
      </dialog>

      <section id="partners" className="section guiding-section"><div className="container guiding-grid"><div><Heading eyebrow={t('guiding.eyebrow')} title={t('guiding.title')} /><a className="button button-primary" href="#contact">{t('guiding.cta')} <ArrowIcon /></a></div><div className="guiding-copy"><p>{t('guiding.body')}</p><p className="operator-names">{t('guiding.names')}</p><a className="text-link" href={whatsapp(true)} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowIcon /></a></div></div></section>

      <section id="gallery" className="section gallery-section"><div className="container"><Heading eyebrow={t('gallery.eyebrow')} title={t('gallery.title')} intro={t('gallery.intro')} /><div className="gallery-grid"><Photo image="galleryOne" alt={t('gallery.birders')} /><Photo image="galleryTwo" alt={t('gallery.boat')} /></div></div></section>

      <section id="team" className="section team-section dark-section"><div className="container"><Heading eyebrow={t('team.eyebrow')} title={t('team.title')} /><div className="team-grid"><article><Photo image="teamVitinho" alt={t('team.vitinhoPhoto')} /><div><h3>{t('team.vitinho')}</h3><p>{t('team.vitinhoRole')}</p><p>{t('team.vitinhoBio')}</p></div></article><article><Photo image="daiani" alt={t('team.daianiPhoto')} /><div><h3>{t('team.daiani')}</h3><p>{t('team.daianiRole')}</p><p>{t('team.daianiBio')}</p></div></article></div></div></section>

      <section id="ronald" className="section ronald-section" aria-labelledby="ronald-title">
        <div className="container ronald-layout">
          <div className="ronald-intro">
            <p className="eyebrow">{t('ronald.eyebrow')}</p>
            <h2 id="ronald-title">{t('ronald.title')}</h2>
            <div className="ronald-author"><div className="ronald-portrait">{media.ronald.src ? <img src={media.ronald.src} alt={t('ronald.photo')} loading="lazy" /> : <span aria-hidden="true">RR</span>}</div><div><strong>Ronald Rosa</strong><span>{t('ronald.credit')}</span></div></div>
            <figure className="ronald-archive">
              <div className="ronald-archive-image">
                <Photo image="archiveCaiman" alt={t('ronald.archiveAlt')} />
              </div>
              <figcaption>
                <span className="ronald-archive-place">{t('ronald.archivePlace')}</span>
                <div className="ronald-archive-identities">
                  <div className="ronald-archive-identity">
                    <span className="ronald-archive-face ronald-archive-face-ford" aria-hidden="true" />
                    <span><strong>Harrison Ford</strong><small>{t('ronald.archiveFordRole')}</small></span>
                  </div>
                  <div className="ronald-archive-identity">
                    <span className="ronald-archive-face ronald-archive-face-ronald" aria-hidden="true" />
                    <span><strong>Ronald Rosa</strong><small>{t('ronald.archiveRonaldRole')}</small></span>
                  </div>
                </div>
              </figcaption>
            </figure>
          </div>
          <blockquote className="ronald-story">{['p1', 'p2', 'p3', 'p4', 'p5'].map(part => <p key={part}>{t(`ronald.${part}`)}</p>)}</blockquote>
        </div>
      </section>

      <section id="contact" className="section contact-section"><div className="container"><Heading eyebrow={t('contact.eyebrow')} title={t('contact.title')} intro={t('contact.intro')} /><div className="contact-grid"><div className="contact-panel"><h3>{t('contact.formTitle')}</h3><ContactForm lang={lang} /></div><div className="contact-panel contact-direct"><div><h3>{t('contact.whatsappTitle')}</h3><p>{t('contact.whatsappText')}</p><a className="button button-primary" href={whatsapp()} target="_blank" rel="noopener noreferrer">{t('contact.whatsappCta')} <ArrowIcon /></a></div><div className="direct-details"><p>{t('contact.email')}</p><a href="mailto:vitinhopantanal@gmail.com">vitinhopantanal@gmail.com</a><a href={whatsapp()} target="_blank" rel="noopener noreferrer">+55 67 99826-0643</a></div></div></div></div></section>
    </main>
    <footer className="site-footer"><div className="container footer-inner"><div><strong>Vitinho Birdwatching Tours</strong><p>{t('footer.line')}</p></div><div><a href="#top"><ArrowIcon direction="up" /> {t('hero.scroll')}</a><p>© {new Date().getFullYear()} · {t('footer.rights')}</p></div></div></footer>
  </>
}
