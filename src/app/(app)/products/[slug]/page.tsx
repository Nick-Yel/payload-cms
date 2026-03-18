import type { Media, Product } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { GridTileImage } from '@/components/Grid/tile'
import { Gallery } from '@/components/product/Gallery'
import { ProductDescription } from '@/components/product/ProductDescription'
import { Button } from '@/components/ui/button'
import productHatImage from '@/endpoints/seed/hat-logo.png'
import productWhiteTeeImage from '@/endpoints/seed/tshirt-white.png'
import configPromise from '@payload-config'
import { ChevronLeftIcon } from 'lucide-react'
import { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

type FallbackProduct = {
  slug: string
  title: string
  description: string
  longDescription: string
  priceLabel: string
  image: StaticImageData
  highlights: string[]
}

const fallbackProducts: Record<string, FallbackProduct> = {
  hat: {
    slug: 'hat',
    title: 'Classic Hat',
    description: 'A simple branded cap example that matches the template storefront aesthetic.',
    longDescription:
      'This fallback product page is shown when the database has not been seeded yet. Once you run the template seed, the real Payload product document for `hat` will automatically take over this route.',
    priceLabel: '$28',
    image: productHatImage,
    highlights: ['Adjustable fit', 'Lightweight everyday wear', 'Template fallback example'],
  },
  tshirt: {
    slug: 'tshirt',
    title: 'Logo T-Shirt',
    description: 'A clean apparel example page for the seeded `tshirt` route in this framework.',
    longDescription:
      'This fallback page keeps the example links working even before your Payload data is seeded. After seeding, the full product document with variants, gallery, and related products will render here instead.',
    priceLabel: '$34',
    image: productWhiteTeeImage,
    highlights: [
      'Soft everyday fabric',
      'Designed for storefront demos',
      'Will be replaced by seeded data',
    ],
  },
}

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })
  const fallbackProduct = getFallbackProduct(slug)

  if (!product && !fallbackProduct) return notFound()

  if (!product && fallbackProduct) {
    return {
      description: fallbackProduct.description,
      title: fallbackProduct.title,
    }
  }

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
          images: [
            {
              alt: seoImage?.alt,
              height: seoImage.height!,
              url: seoImage?.url,
              width: seoImage.width!,
            },
          ],
        }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title: product.meta?.title || product.title,
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })
  const fallbackProduct = getFallbackProduct(slug)

  if (!product && fallbackProduct) {
    return <FallbackProductPage product={fallbackProduct} />
  }

  if (!product) return notFound()

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = product.enableVariants
    ? product?.variants?.docs?.some((variant) => {
        if (typeof variant !== 'object') return false
        return variant.inventory && variant?.inventory > 0
      })
    : product.inventory! > 0

  let price = product.priceInUSD

  if (product.enableVariants && product?.variants?.docs?.length) {
    price = product?.variants?.docs?.reduce((acc, variant) => {
      if (typeof variant === 'object' && variant?.priceInUSD && acc && variant?.priceInUSD > acc) {
        return variant.priceInUSD
      }
      return acc
    }, price)
  }

  const productJsonLd = {
    name: product.title,
    '@context': 'https://schema.org',
    '@type': 'Product',
    description: product.description,
    image: metaImage?.url,
    offers: {
      '@type': 'AggregateOffer',
      availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      price: price,
      priceCurrency: 'usd',
    },
  }

  const relatedProducts =
    product.relatedProducts?.filter((relatedProduct) => typeof relatedProduct === 'object') ?? []

  return (
    <React.Fragment>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
        type="application/ld+json"
      />
      <div className="container pt-8 pb-8">
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/shop">
            <ChevronLeftIcon />
            All products
          </Link>
        </Button>
        <div className="flex flex-col gap-12 rounded-lg border p-8 md:py-12 lg:flex-row lg:gap-8 bg-primary-foreground">
          <div className="h-full w-full basis-full lg:basis-1/2">
            <Suspense
              fallback={
                <div className="relative aspect-square h-full max-h-[550px] w-full overflow-hidden" />
              }
            >
              {Boolean(gallery?.length) && <Gallery gallery={gallery} />}
            </Suspense>
          </div>

          <div className="basis-full lg:basis-1/2">
            <ProductDescription product={product} />
          </div>
        </div>
      </div>

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : <></>}

      {relatedProducts.length ? (
        <div className="container">
          <RelatedProducts products={relatedProducts as Product[]} />
        </div>
      ) : (
        <></>
      )}
    </React.Fragment>
  )
}

function RelatedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null

  return (
    <div className="py-8">
      <h2 className="mb-4 text-2xl font-bold">Related Products</h2>
      <ul className="flex w-full gap-4 overflow-x-auto pt-1">
        {products.map((product) => (
          <li
            className="aspect-square w-full flex-none min-[475px]:w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5"
            key={product.id}
          >
            <Link className="relative h-full w-full" href={`/products/${product.slug}`}>
              <GridTileImage
                label={{
                  amount: product.priceInUSD!,
                  title: product.title,
                }}
                media={product.meta?.image as Media}
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FallbackProductPage({ product }: { product: FallbackProduct }) {
  return (
    <div className="container pt-8 pb-8">
      <Button asChild className="mb-4" variant="ghost">
        <Link href="/shop">
          <ChevronLeftIcon />
          All products
        </Link>
      </Button>

      <div className="flex flex-col gap-12 rounded-lg border bg-primary-foreground p-8 md:py-12 lg:flex-row lg:gap-8">
        <div className="basis-full lg:basis-1/2">
          <div className="relative aspect-square overflow-hidden rounded-2xl border bg-card">
            <Image
              alt={product.title}
              className="object-contain p-10"
              fill
              priority
              src={product.image}
            />
          </div>
        </div>

        <div className="basis-full lg:basis-1/2">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary/60">
            Example product page
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">{product.title}</h1>
          <p className="mt-4 text-xl font-medium text-primary/70">{product.priceLabel}</p>
          <p className="mt-6 text-base leading-7 text-muted-foreground">{product.description}</p>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            {product.longDescription}
          </p>

          <ul className="mt-8 space-y-3">
            {product.highlights.map((highlight) => (
              <li
                className="rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground"
                key={highlight}
              >
                {highlight}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/shop">Browse all products</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Back to homepage</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function getFallbackProduct(slug: string): FallbackProduct | null {
  return fallbackProducts[slug] ?? null
}

const queryProductBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'products',
    depth: 3,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: slug,
          },
        },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    populate: {
      variants: {
        title: true,
        priceInUSD: true,
        inventory: true,
        options: true,
      },
    },
  })

  return result.docs?.[0] || null
}
