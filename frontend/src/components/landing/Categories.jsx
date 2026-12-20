const categories = [
  { icon: "/icons/breakfast.svg", name: "Breakfast", subtitle: "Quick mornings" },
  { icon: "/icons/lunch.svg", name: "Lunch", subtitle: "Midday fuel" },
  { icon: "/icons/dinner.svg", name: "Dinner", subtitle: "Comfort meals" },
  { icon: "/icons/snacks.svg", name: "Snacks", subtitle: "Study bites" },
  { icon: "/icons/desserts.svg", name: "Desserts", subtitle: "Sweet treats" },
];

export default function Categories() {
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

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((category) => (
          <a
            key={category.name}
            href="#recipes"
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#c7c4d8] bg-white p-5 text-center transition-all hover:border-brand-600 hover:shadow-sm"
          >
            <span
              className="flex size-12 items-center justify-center rounded-full bg-[#f3f3f7]"
              aria-hidden="true"
            >
              <img
                src={category.icon}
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
                {category.subtitle}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
