import { Link } from "react-router-dom";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section
      id="top"
      className="rounded-xl border border-[#c7c4d8] bg-white p-6 sm:p-10 lg:p-12"
    >
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Left Copy */}
        <div className="flex flex-col items-start gap-6">

          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1a1c1f] sm:text-4xl">
            Discover. Cook. Connect.
          </h1>

          <p className="text-base leading-relaxed text-[#464555] sm:text-lg">
            Discover recipes shared by home cooks, share your own culinary
            creations, and connect with fellow cooking enthusiasts in our
            community.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button as="a" href="#recipes" className="px-6">
              Explore Recipes
            </Button>
            <Button as={Link} to="/register" variant="outline" className="px-6">
              Share Your Recipe
            </Button>
          </div>
        </div>

        {/* Right Illustration */}
        <div className="overflow-hidden rounded-xl border border-[#c7c4d8] bg-[#f3f3f7]">
          <div className="aspect-[4/3] w-full">
            <img
              src="/images/hero-cooking.png"
              alt="Students cooking together in a bright kitchen"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
