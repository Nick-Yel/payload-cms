import type { Product } from '@/payload-types'

import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import { Button } from '@/components/ui/button'
import productHatImage from '@/endpoints/seed/hat-logo.png'
import productBlackTeeImage from '@/endpoints/seed/tshirt-black.png'
import {
    default as heroBackground,
    default as productWhiteTeeImage,
} from '@/endpoints/seed/tshirt-white.png'
import configPromise from '@payload-config'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'

export const metadata = {
  title: 'Home',
  description:
    'A modern storefront landing page with brand story, services, and featured products.',
}

const serviceHighlights = [
  {
    title: 'Custom Project Planning',
    description:
      'We help shape the right product mix, launch cadence, and merchandising plan for growing brands.',
  },
  {
    title: 'Fast Fulfillment',
    description:
      'Orders are packed with care and routed quickly so customers get a smooth post-purchase experience.',
  },
  {
    title: 'Quality Support',
    description:
      'From sizing questions to product recommendations, our team stays available before and after checkout.',
  },
] as const

const placeholderProducts = [
  {
    title: 'White Logo Tee',
    description: 'Uses the seeded `tshirt` product page from the template.',
    price: '$34',
    href: '/products/tshirt',
    image: productWhiteTeeImage,
  },
  {
    title: 'Classic Hat',
    description: 'Uses the seeded `hat` product page from the framework.',
    price: '$28',
    href: '/products/hat',
    image: productHatImage,
  },
  {
    title: 'Black Logo Tee',
    description: 'Points to the same seeded T-shirt detail page with alternate artwork.',
    price: '$34',
    href: '/products/tshirt',
    image: productBlackTeeImage,
  },
] as const

async function getFeaturedProducts(): Promise<Partial<Product>[]> {
  const payload = await getPayload({ config: configPromise })

  const products = await payload.find({
    collection: 'products',
    draft: false,
    limit: 4,
    overrideAccess: false,
    select: {
      gallery: true,
      priceInUSD: true,
      slug: true,
      title: true,
      variants: true,
    },
    sort: '-updatedAt',
    where: {
      _status: {
        equals: 'published',
      },
    },
  })

  return products.docs
}

function PlaceholderProductCard({
  title,
  description,
  price,
  href,
  image,
}: {
  title: string
  description: string
  price: string
  href: string
  image: StaticImageData
}) {
  return (
    <Link
      className="group block rounded-3xl border border-border bg-card p-6 shadow-sm transition-transform duration-300 hover:-translate-y-1"
      href={href}
    >
      <div className="relative mb-6 aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-100 via-white to-neutral-200 dark:from-neutral-900 dark:via-neutral-950 dark:to-neutral-800">
        <Image
          alt={title}
          className="object-contain p-8 transition duration-300 group-hover:scale-105"
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          src={image}
        />
      </div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-primary/60">
            Click to explore
          </p>
        </div>
        <span className="font-mono text-sm text-primary/70">{price}</span>
      </div>
    </Link>
  )
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts()

  return (
    <div className="pb-24">
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-background via-background to-muted/40">
        <div className="absolute inset-0">
          <Image
            alt="Folded apparel background"
            className="object-cover opacity-20"
            fill
            priority
            sizes="100vw"
            src={heroBackground}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/92 to-background/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-transparent to-background" />
        </div>
        <div className="container relative py-20 md:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <span className="inline-flex rounded-full border border-border bg-background px-4 py-2 font-mono text-xs uppercase tracking-[0.25em] text-primary/70">
                New season landing page
              </span>
              <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-foreground md:text-6xl">
                Build a polished storefront that introduces your brand in seconds.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
                This landing page now gives you a clear banner, service highlights, an about us
                story, and featured product cards to guide visitors from first impression to
                checkout.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/shop">Shop featured products</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/contact">Talk to our team</Link>
                </Button>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-background/80 p-4 backdrop-blur">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary/60">01</p>
                  <p className="mt-2 text-sm text-muted-foreground">Brand-first messaging</p>
                </div>
                <div className="rounded-2xl border border-border bg-background/80 p-4 backdrop-blur">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary/60">02</p>
                  <p className="mt-2 text-sm text-muted-foreground">Conversion-ready sections</p>
                </div>
                <div className="rounded-2xl border border-border bg-background/80 p-4 backdrop-blur">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary/60">03</p>
                  <p className="mt-2 text-sm text-muted-foreground">Easy to extend in Payload</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(120,120,120,0.18),transparent_55%)]" />
              <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm md:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-primary p-6 text-primary-foreground sm:col-span-2">
                    <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary-foreground/70">
                      Banner
                    </p>
                    <p className="mt-3 text-2xl font-semibold">
                      Stronger positioning above the fold
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-5">
                    <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary/60">
                      Services
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Explain what you do with short, scannable cards.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-5">
                    <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary/60">
                      About us
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Add trust-building copy and brand story content.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-5 sm:col-span-2">
                    <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary/60">
                      Featured products
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Pull recent products directly from Payload and show them on the homepage.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary/60">Services</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            A simple service section that explains value fast.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {serviceHighlights.map((service, index) => (
            <article
              className="rounded-3xl border border-border bg-card p-6 shadow-sm"
              key={service.title}
            >
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-primary/60">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 text-xl font-semibold text-foreground">{service.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{service.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/30">
        <div className="container grid gap-10 py-20 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary/60">About us</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Designed for brands that want a clean, credible online presence.
            </h2>
            <p className="mt-5 text-base leading-7 text-muted-foreground">
              We focus on thoughtful presentation, approachable shopping flows, and a storefront
              structure that is easy to keep fresh inside Payload. This makes the site easier for
              visitors to trust and easier for your team to maintain.
            </p>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              The section layout here is intentionally modular, so you can later move it into CMS
              blocks if you want editors to manage every piece visually.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-border bg-background p-6">
              <p className="text-3xl font-semibold text-foreground">10+</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Reusable sections and components already in the project.
              </p>
            </div>
            <div className="rounded-3xl border border-border bg-background p-6">
              <p className="text-3xl font-semibold text-foreground">100%</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Compatible with extending into Payload-managed content later.
              </p>
            </div>
            <div className="rounded-3xl border border-border bg-background p-6 sm:col-span-2">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary/60">
                Why this works
              </p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                The homepage now gives visitors a clear entry point: an eye-catching banner, service
                explanation, brand story, and products to browse immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary/60">
              Featured products
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              A few product cards to pull shoppers deeper into the store.
            </h2>
          </div>
          <Button asChild variant="outline">
            <Link href="/shop">View all products</Link>
          </Button>
        </div>

        {featuredProducts.length > 0 ? (
          <Grid className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductGridItem key={product.id} product={product} />
            ))}
          </Grid>
        ) : (
          <Grid className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {placeholderProducts.map((product) => (
              <PlaceholderProductCard key={product.title} {...product} />
            ))}
          </Grid>
        )}
      </section>
    </div>
  )
}
