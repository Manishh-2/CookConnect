import Hero from "../components/landing/Hero";
import FeaturedRecipes from "../components/landing/FeaturedRecipes";
import Categories from "../components/landing/Categories";
import Gallery from "../components/landing/Gallery";
import CommunitySection from "../components/landing/CommunitySection";
import CallToAction from "../components/landing/CallToAction";

export default function Home() {
  return (
    <div className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1760px]">
      <div className="flex flex-col gap-16 rounded-2xl bg-white px-5 py-8 sm:px-10 sm:py-12 lg:px-12">
        <Hero />
        <FeaturedRecipes />
        <Categories />
        <Gallery />
        <CommunitySection />
        <CallToAction />
      </div>
    </div>
  );
}
