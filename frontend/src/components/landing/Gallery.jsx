import { Link } from "react-router-dom";

const galleryPhotos = [
  {
    src: "/images/profile-spaghetti.png",
    alt: "One-pan garlic herb spaghetti fresh off the stove",
    title: "One-Pan Herb Garlic Spaghetti",
    tag: "15-Min Dinner",
    featured: true,
  },
  {
    src: "/images/profile-french-toast.png",
    alt: "Golden air fryer brioche custard French toast",
    title: "Air Fryer Custard French Toast",
    tag: "Morning Favorite",
  },
  {
    src: "/images/profile-fried-rice.png",
    alt: "Crispy dorm-style vegetable fried rice bowl",
    title: "Veggie Pantry Fried Rice",
    tag: "Budget Classic",
  },
  {
    src: "/images/dorm-spice-setup.png",
    alt: "Organized kitchen spice jars and pantry essentials",
    title: "Compact Spice Setup",
    tag: "Kitchen Hack",
  },
  {
    src: "/images/recipe-lava-pots.png",
    alt: "Warm dark chocolate lava cake pots",
    title: "Molten Dark Chocolate Pots",
    tag: "Sweet Treat",
  },
];

export default function Gallery() {
  const [heroPhoto, ...gridPhotos] = galleryPhotos;

  return (
    <section id="gallery" className="scroll-mt-24 flex flex-col gap-6">
      <div className="flex flex-col gap-2 border-b border-[#eceae4] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-700">
            Fresh From Member Kitchens
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#1a1c1f] sm:text-3xl">
            Cooked &amp; Shared This Week
          </h2>
        </div>

        <Link
          to="/recipes"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-600"
        >
          <span>Explore full recipe catalog</span>
          <span className="material-icons text-[16px]" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </div>

      {/* Editorial Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Large Editorial Feature Shot */}
        <Link
          to="/recipes"
          className="group relative overflow-hidden rounded-2xl bg-[#f3f2ee] lg:col-span-6 lg:row-span-2"
        >
          <img
            src={heroPhoto.src}
            alt={heroPhoto.alt}
            width="800"
            height="600"
            loading="lazy"
            decoding="async"
            className="h-72 w-full object-cover transition-transform duration-500 group-hover:scale-105 lg:h-full lg:min-h-[420px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 flex flex-col gap-1 text-white">
            <span className="text-xs font-semibold tracking-wider uppercase text-white/80">
              {heroPhoto.tag}
            </span>
            <h3 className="font-display text-xl font-bold sm:text-2xl">
              {heroPhoto.title}
            </h3>
          </div>
        </Link>

        {/* 4 Curated Dish Tiles */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-6">
          {gridPhotos.map((photo) => (
            <Link
              key={photo.src}
              to="/recipes"
              className="group relative overflow-hidden rounded-2xl bg-[#f3f2ee]"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                width="600"
                height="400"
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute inset-x-3.5 bottom-3 flex flex-col text-white">
                <span className="text-[11px] font-medium text-white/80">
                  {photo.tag}
                </span>
                <span className="line-clamp-1 font-display text-sm font-semibold sm:text-base">
                  {photo.title}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
