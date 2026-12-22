import { Link } from "react-router-dom";

const featuredRecipes = [
  {
    id: 1,
    title: "Creamy Garlic Herb Pasta",
    category: "Dinner",
    time: "25 mins",
    rating: "4.8",
    reviews: 24,
    author: "Sarah Jenkins",
    initial: "S",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4f49cb]",
    image: "/images/recipe-pasta.png",
  },
  {
    id: 2,
    title: "Berry Acai Smoothie Bowl",
    category: "Breakfast",
    time: "10 mins",
    rating: "4.9",
    reviews: 18,
    author: "Alex Rivera",
    initial: "A",
    avatarBg: "bg-[#ffdbc9]",
    avatarText: "text-[#974400]",
    image: "/images/recipe-acai.png",
  },
  {
    id: 3,
    title: "Roasted Chickpea Salad",
    category: "Lunch",
    time: "20 mins",
    rating: "4.7",
    reviews: 15,
    author: "Priya Patel",
    initial: "P",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4a3fe5]",
    image: "/images/recipe-chickpea.png",
  },
  {
    id: 4,
    title: "Dark Chocolate Lava Pots",
    category: "Desserts",
    time: "35 mins",
    rating: "4.9",
    reviews: 31,
    author: "David Kim",
    initial: "D",
    avatarBg: "bg-[#e2dfff]",
    avatarText: "text-[#4f49cb]",
    image: "/images/recipe-lava-pots.png",
  },
];

export default function FeaturedRecipes() {
  return (
    <section id="recipes" className="scroll-mt-24 flex flex-col gap-6">
      <div className="flex flex-col gap-3 border-b border-[#ededf1] pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-2xl font-semibold text-[#1a1c1f]">
            Featured Recipes
          </h2>
          <p className="text-sm text-[#464555]">
            Discover recipes shared by the CookConnect community.
          </p>
        </div>

        <Link
          to="/recipes"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
        >
          <span>View All Recipes</span>
          <span className="material-icons text-[16px]" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {featuredRecipes.map((recipe) => (
          <article
            key={recipe.id}
            className="group flex flex-col overflow-hidden rounded-xl border border-[#c7c4d8] bg-white transition-shadow hover:shadow-md"
          >
            {/* Recipe Image + Category Pill */}
            <Link
              to={`/recipes/${recipe.id}`}
              className="relative block h-48 w-full overflow-hidden bg-[#ededf1]"
            >
              <img
                src={recipe.image}
                alt={recipe.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute top-3 right-3 rounded-full border border-[#c7c4d8] bg-white px-2.5 py-0.5 text-xs font-medium text-brand-800">
                {recipe.category}
              </span>
            </Link>

            {/* Card Body */}
            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-base font-semibold text-[#1a1c1f]">
                  {recipe.title}
                </h3>

                <div className="flex items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-[#464555]">
                    <span
                      className="material-icons text-[14px] text-[#777587]"
                      aria-hidden="true"
                    >
                      schedule
                    </span>
                    {recipe.time}
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <span
                      className="material-icons text-[14px] text-[#bd5700]"
                      aria-hidden="true"
                    >
                      star
                    </span>
                    <span className="font-medium text-[#1a1c1f]">
                      {recipe.rating}
                    </span>
                    <span className="text-[#777587]">({recipe.reviews})</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 border-t border-[#ededf1] pt-3">
                <span
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${recipe.avatarBg} ${recipe.avatarText}`}
                >
                  {recipe.initial}
                </span>
                <span className="text-sm font-medium text-[#464555]">
                  {recipe.author}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
