import { Link } from "react-router-dom";
import Button from "../ui/Button";

export default function CallToAction() {
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-[#c7c4d8] bg-[#f3f3f7] px-6 py-10 text-center sm:p-10">
      
      <h2 className="font-display text-2xl font-semibold text-[#1a1c1f]">
        Have a recipe to share?
      </h2>

      <p className="max-w-2xl text-base text-[#464555]">
        Share your favourite everyday meals, family secrets, or quick snacks
        with fellow food lovers on CookConnect.
      </p>

      <div className="pt-2">
        <Button as={Link} to="/register" className="min-h-[52px] px-6">
          <span>Share Your Recipe</span>
          <span className="material-icons text-[18px]" aria-hidden="true">
            add
          </span>
        </Button>
      </div>
    </section>
  );
}
