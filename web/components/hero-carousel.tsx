"use client";

import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { A11y, Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper/types";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

// Four of the seeded categories, with their Cloudinary images. They are fixed here instead of loaded
// from the API, so the first image can start loading at once.
const slides = [
  { slug: "furniture", name: "Furniture", text: "Sofas, tables, beds and storage", image: "https://res.cloudinary.com/lzszb2ca/image/upload/v1797626244/bechedaw/categories/furniture.jpg" },
  { slug: "electronics", name: "Electronics", text: "Phones, laptops, cameras and accessories", image: "https://res.cloudinary.com/lzszb2ca/image/upload/v1797626243/bechedaw/categories/electronics.jpg" },
  { slug: "fashion", name: "Fashion", text: "Clothing, shoes, bags and watches", image: "https://res.cloudinary.com/lzszb2ca/image/upload/v1797626248/bechedaw/categories/fashion.jpg" },
  { slug: "books", name: "Books & literature", text: "Textbooks, novels and children's books", image: "https://res.cloudinary.com/lzszb2ca/image/upload/v1797626246/bechedaw/categories/books.jpg" },
];

// The dots are 10 px with 24 px between their centres, so each is easy to tap. The current one is a wider
// terracotta bar, so it differs by shape as well as color. Swiper's own CSS wins over Tailwind classes, so
// the dots are styled through Swiper's CSS variables, and focus shows as an outline.
const dots =
  "hero-dots flex items-center justify-center [--swiper-pagination-bullet-horizontal-gap:7px] [--swiper-pagination-bullet-size:10px] [--swiper-pagination-bullet-border-radius:9999px] [--swiper-pagination-bullet-inactive-color:var(--primary)] [--swiper-pagination-bullet-inactive-opacity:0.35] [--swiper-pagination-color:var(--brand-accent-strong)] [&_.swiper-pagination-bullet]:transition-[width] [&_.swiper-pagination-bullet-active]:[--swiper-pagination-bullet-width:20px] [&_.swiper-pagination-bullet:focus-visible]:outline-2 [&_.swiper-pagination-bullet:focus-visible]:outline-offset-2 [&_.swiper-pagination-bullet:focus-visible]:outline-ring";

const control =
  "grid size-8 place-items-center rounded-full text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 outline-none";

// The slides cross-fade every 5 seconds and stop while pointed at or while a link or button inside has
// focus. With "reduce motion" switched on they never change by themselves and change without a fade.
export function HeroCarousel() {
  const swiper = useRef<SwiperType>(null);
  const [playing, setPlaying] = useState(true);

  function setup(instance: SwiperType) {
    swiper.current = instance;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      instance.autoplay.stop();
      instance.params.speed = 0;
      setPlaying(false);
    }
  }

  // The pause button stops autoplay until the visitor presses play (WCAG 2.2.2). After play, the slides
  // still wait while the button keeps focus, like any other focus inside the carousel.
  function togglePlaying(button: HTMLButtonElement) {
    const autoplay = swiper.current?.autoplay;
    if (!autoplay) return;
    if (playing) autoplay.stop();
    else {
      autoplay.start();
      if (document.activeElement === button) autoplay.pause();
    }
    setPlaying(!playing);
  }

  return (
    <div
      className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary"
      onFocus={() => swiper.current?.autoplay.running && swiper.current.autoplay.pause()}
      // Swiper resumes when the pointer leaves; keep waiting if focus is still inside.
      onMouseLeave={(event) => {
        if (event.currentTarget.contains(document.activeElement) && swiper.current?.autoplay.running) {
          swiper.current.autoplay.pause();
        }
      }}
      onBlur={(event) => {
        const leftCarousel = !event.currentTarget.contains(event.relatedTarget);
        if (leftCarousel && swiper.current?.autoplay.running && !event.currentTarget.matches(":hover")) {
          swiper.current.autoplay.resume();
        }
      }}
    >
      <Swiper
        modules={[A11y, Autoplay, EffectFade, Pagination]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={700}
        rewind
        autoplay={{ delay: 5000, pauseOnMouseEnter: true, disableOnInteraction: false }}
        pagination={{ el: ".hero-dots", clickable: true, bulletElement: "button" }}
        a11y={{ containerMessage: "Popular categories", slideLabelMessage: "{{index}} of {{slidesLength}}" }}
        onSwiper={setup}
        className="size-full"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={slide.slug}>
            <Link
              href={`/categories/${slide.slug}`}
              className="group relative block size-full outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50"
            >
              <Image
                src={slide.image}
                alt=""
                fill
                preload={index === 0}
                fetchPriority={index === 0 ? "high" : undefined}
                sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
                className={`object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-104 ${index === 0 ? "duration-400 motion-safe:animate-in motion-safe:zoom-in-105" : ""}`}
              />
              {/* A dark caption bar, so the white text stays readable on any photo (at least 7:1). */}
              <div className="absolute inset-x-0 bottom-0 bg-foreground/80 px-5 py-4 text-primary-foreground backdrop-blur-sm sm:px-6">

                <p className="font-heading text-xl font-semibold sm:text-2xl">{slide.name}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-primary-foreground/90 sm:text-base">
                  {slide.text}
                  <ArrowRightIcon className="size-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden />
                </p>
              </div>
            </Link>
          </SwiperSlide>
        ))}
        <div
          slot="container-end"
          className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-full bg-background/90 p-1 shadow-sm backdrop-blur-sm"
        >
          <button type="button" aria-label="Previous slide" className={control} onClick={() => swiper.current?.slidePrev()}>
            <ChevronLeftIcon className="size-4" aria-hidden />
          </button>
          {/* Fixed width (3 dots of 24 px and the current one of 34 px), so the bar does not grow when Swiper adds them. */}
          <div className={dots} style={{ width: 106 }} />
          <button type="button" aria-label="Next slide" className={control} onClick={() => swiper.current?.slideNext()}>
            <ChevronRightIcon className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause slides" : "Play slides"}
            className={control}
            onClick={(event) => togglePlaying(event.currentTarget)}
          >
            {playing ? <PauseIcon className="size-4" aria-hidden /> : <PlayIcon className="size-4" aria-hidden />}
          </button>
        </div>
      </Swiper>
    </div>
  );
}
