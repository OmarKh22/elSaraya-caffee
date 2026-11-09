"use client";

import { Hero } from "@/components/home/Hero";
import { Categories } from "@/components/home/Categories";
import { BestSellers } from "@/components/home/BestSellers";
import { BrandStory } from "@/components/home/BrandStory";
import { WhyUs } from "@/components/home/WhyUs";
import { Reviews } from "@/components/home/Reviews";
import { FinalCTA } from "@/components/home/FinalCTA";

/** الصفحة الرئيسية — تجربة متجرية متكاملة */
export function HomeView() {
  return (
    <>
      <Hero />
      <Categories />
      <BestSellers />
      <BrandStory />
      <WhyUs />
      <Reviews />
      <FinalCTA />
    </>
  );
}
