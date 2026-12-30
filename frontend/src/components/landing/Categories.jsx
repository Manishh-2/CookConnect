import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../../api/categories";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    getCategories()
      .then((data) => {
        if (!ignore && Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section id="categories" className="scroll-mt-24 flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-2xl font-semibold text-[#1a1c1f]">
          Explore Categories
        </h2>
        <p className="text-sm text-[#464555]">
          Browse reliable recipes categorized for every meal of your day.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-xl border border-[#e9e7ef] bg-[#f8f8fb]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/recipes?category=${encodeURIComponent(category.name)}`}
              className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#c7c4d8] bg-white p-5 text-center transition-all hover:border-brand-600 hover:shadow-sm"
            >
              <span
                className="flex size-12 items-center justify-center rounded-full bg-[#f3f3f7]"
                aria-hidden="true"
              >
                <img
                  src={category.icon_url || "/icons/dinner.svg"}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6"
                />
              </span>
              <div className="flex flex-col gap-0.5">
                <h3 className="font-display text-base font-semibold text-[#1a1c1f]">
                  {category.name}
                </h3>
                <p className="text-xs font-medium text-[#464555]">
                  {category.subtitle || `${category.recipe_count || 0} recipes`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
