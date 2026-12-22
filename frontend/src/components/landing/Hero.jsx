import { Link } from "react-router-dom";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

export default function Hero() {
  const { user } = useAuth();

  return (
    <section
      id="top"
      className="overflow-hidden rounded-2xl border border-[#e7e5df] bg-[#faf9f6] p-6 sm:p-10 lg:p-12 xl:p-14"
    >
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Copy */}
        <div className="flex flex-col items-start gap-6 lg:col-span-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-700">
            CookConnect Community Cookbook
          </p>

          <h1 className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-[#1a1c1f] sm:text-5xl xl:text-[54px]">
            Discover. Cook. Connect.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#464555] sm:text-lg">
            Real recipes tested in everyday kitchens—browse quick weeknight
            dishes, upload your own creations, and trade cooking tips with
            fellow food lovers.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Button
              as={Link}
              to={user ? "/recipes" : "/login"}
              className="px-6"
            >
              Explore Recipes
            </Button>
            <Button
              as={Link}
              to={user ? "/recipes/new" : "/register"}
              variant="outline"
              className="bg-white px-6"
            >
              Share Your Recipe
            </Button>
          </div>

          <div className="mt-2 grid w-full max-w-md grid-cols-3 gap-4 border-t border-[#e7e5df] pt-5">
            <div>
              <p className="font-display text-xl font-bold text-[#1a1c1f] sm:text-2xl">
                20 min
              </p>
              <p className="text-xs text-[#666473]">Avg prep time</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[#1a1c1f] sm:text-2xl">
                5+
              </p>
              <p className="text-xs text-[#666473]">Meal categories</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[#1a1c1f] sm:text-2xl">
                100%
              </p>
              <p className="text-xs text-[#666473]">Home tested</p>
            </div>
          </div>
        </div>

        {/* Right Editorial Image Frame */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[#e7e5df] bg-white shadow-sm">
            <div className="aspect-[4/3] w-full">
              <img
                src="/images/hero-cooking.png"
                alt="Home cooks preparing fresh dishes together in a bright kitchen"
                width="960"
                height="720"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
