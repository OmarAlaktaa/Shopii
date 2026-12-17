import { useState } from "react";
import { Link } from "react-router-dom";
import { SITE } from "../content/site.js";
import { useCatalog } from "../features/products/useCatalog.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { Icon } from "../components/common/Icon.jsx";
import { ProductCard } from "../components/common/ProductCard.jsx";
import { ProductImage } from "../components/common/ProductImage.jsx";
import { Price } from "../components/common/Price.jsx";
import { SectionHead } from "../components/common/PageParts.jsx";
import { ProductGridSkeleton } from "../components/common/Skeleton.jsx";
import { ErrorState, SetupNotice } from "../components/common/States.jsx";

function heroFromProducts(products) {
  return (
    products.find((product) => product.meta.featured === 1) ?? products[0] ?? null
  );
}

function fillToFour(primary, all) {
  const seen = new Set(primary.map((product) => product.productId));
  const extra = all
    .filter((product) => !seen.has(product.productId))
    .slice(0, 4 - primary.length);
  return [...primary, ...extra].slice(0, 4);
}

export function HomePage() {
  useDocumentTitle(null);
  const { products, navCategories, status, error, reload } = useCatalog();
  const hero = heroFromProducts(products);

  const newIn = fillToFour(
    products.filter((product) => product.meta.isNew),
    products,
  );
  const mostWanted = products
    .filter((product) => product.productId !== hero?.productId)
    .sort((a, b) => b.meta.rating - a.meta.rating)
    .slice(0, 4);

  const roomCategory =
    navCategories.find((category) => category.slug === "home-and-kitchen") ??
    navCategories[0] ??
    null;
  const roomPicks = roomCategory
    ? products
        .filter((product) => product.categoryId === roomCategory.id)
        .slice(0, 3)
    : [];

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">The Shopii edit · {SITE.volume}</p>
            <h1 className="hero__title">
              Objects for a
              <span>
                <em>slower</em> everyday.
              </span>
            </h1>
            <p className="hero__lede">
              A small, considered collection of things that earn their place:
              good sound, better layers, and objects for the rooms you actually
              live in.
            </p>
            <div className="hero__actions">
              <Link to="/shop" className="btn btn--dark">
                Shop the edit
              </Link>
              <Link to="/#standard" className="text-link">
                Read the standard <Icon name="arrow-right" size={15} />
              </Link>
            </div>
            <dl className="hero__stats">
              <div>
                <dt>{String(products.length).padStart(2, "0")}</dt>
                <dd>Objects in the edit</dd>
              </div>
              <div>
                <dt>{navCategories.length}</dt>
                <dd>Departments</dd>
              </div>
              <div>
                <dt>No. 04</dt>
                <dd>Winter 2026</dd>
              </div>
            </dl>
          </div>

          <div className="hero__visual">
            <div className="hero__frame">
              {hero ? (
                <>
                  <Link
                    to={`/shop/${hero.productId}`}
                    className="hero__image-link"
                  >
                    <ProductImage
                      src={hero.meta.images[0]}
                      alt={`${hero.name} by ${hero.meta.brandName}`}
                      className="hero__image"
                      priority
                    />
                  </Link>
                  <span className="hero__index">
                    No. 01 / Cover object
                  </span>
                  <div className="hero__caption">
                    <span>{hero.name}</span>
                    <Price
                      amount={hero.soldPrice ?? hero.meta.price}
                      compareAt={hero.meta.compareAtPrice}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="media-fallback hero__image" role="img" aria-label="Shopii">
                    <span>Shopii</span>
                  </div>
                  <span className="hero__index">
                    No. 01 / Cover object
                  </span>
                  <div className="hero__caption">
                    <span>The edit is loading</span>
                  </div>
                </>
              )}
            </div>
            <span className="hero__stamp" aria-hidden="true">
              Shopii
              <span>SS / 26</span>
            </span>
          </div>
        </div>
      </section>

      <div className="ticker" aria-label="Departments">
        <div className="container ticker__inner">
          {navCategories.map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.id}`}
              className="ticker__link"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>

      {status === "error" ? (
        <section className="section">
          <div className="container">
            <ErrorState
              title="We couldn’t load the catalog"
              message={error?.message}
              onRetry={reload}
            />
          </div>
        </section>
      ) : null}

      {status === "success" && products.length === 0 ? (
        <section className="section">
          <div className="container">
            <SetupNotice />
          </div>
        </section>
      ) : null}

      {status === "loading" ? (
        <section className="section">
          <div className="container">
            <SectionHead
              eyebrow="New this week"
              title="The latest additions to the edit."
              action={
                <Link to="/shop?sort=newest" className="text-link">
                  All new in <Icon name="arrow-right" size={15} />
                </Link>
              }
            />
            <ProductGridSkeleton count={4} />
          </div>
        </section>
      ) : null}

      {products.length > 0 ? (
        <>
          <section className="section">
            <div className="container">
              <SectionHead
                eyebrow="New this week"
                title="The latest additions to the edit."
                action={
                  <Link to="/shop?sort=newest" className="text-link">
                    All new in <Icon name="arrow-right" size={15} />
                  </Link>
                }
              />
              <div className="product-grid product-grid--4">
                {newIn.map((product, index) => (
                  <ProductCard
                    key={product.productId}
                    product={product}
                    index={index}
                    priority={index < 2}
                  />
                ))}
              </div>
            </div>
          </section>

          <DepartmentIndex products={products} categories={navCategories} />

          <StandardBand />

          <RoomFeature picks={roomPicks} category={roomCategory} />

          <section className="section section--tight">
            <div className="container">
              <SectionHead
                eyebrow="Most wanted"
                title="The ones that keep leaving the shelf."
                action={
                  <Link to="/shop?sort=rating" className="text-link">
                    Shop all objects <Icon name="arrow-right" size={15} />
                  </Link>
                }
              />
              <div className="product-grid product-grid--4">
                {mostWanted.map((product, index) => (
                  <ProductCard
                    key={product.productId}
                    product={product}
                    index={index}
                  />
                ))}
              </div>
            </div>
          </section>
        </>
      ) : null}

      {status !== "loading" && products.length === 0 ? (
        <>
          <DepartmentIndex products={products} categories={navCategories} />
          <StandardBand />
          <RoomFeature picks={roomPicks} category={roomCategory} />
        </>
      ) : null}
    </>
  );
}

function DepartmentIndex({ categories, products }) {
  const [activeId, setActiveId] = useState(categories[0]?.id ?? null);
  const active =
    categories.find((category) => category.id === activeId) ?? categories[0];
  const counts = new Map(
    categories.map((category) => [
      category.id,
      products.filter((product) => product.categoryId === category.id).length,
    ]),
  );

  if (categories.length === 0) return null;

  return (
    <section className="section departments" id="departments">
      <div className="container">
        <SectionHead
          eyebrow={`${categories.length} departments`}
          title="A place for everything."
          action={
            <Link to="/shop" className="text-link">
              Browse the full edit <Icon name="arrow-right" size={15} />
            </Link>
          }
        />

        <div className="departments__grid">
          <ul className="departments__list">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/shop?category=${category.id}`}
                  className={`departments__row ${category.id === active?.id ? "is-active" : ""}`.trim()}
                  onMouseEnter={() => setActiveId(category.id)}
                  onFocus={() => setActiveId(category.id)}
                >
                  <span className="departments__index">{category.index}</span>
                  <span className="departments__name">{category.name}</span>
                  <span className="departments__count">
                    {counts.get(category.id)}{" "}
                    {counts.get(category.id) === 1 ? "object" : "objects"}
                  </span>
                  <span className="departments__arrow" aria-hidden="true">
                    <Icon name="arrow-up-right" size={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {active ? (
            <div className="departments__preview" aria-hidden="true">
              <img key={active.id} src={active.previewImage} alt="" />
              <div className="departments__preview-caption">
                <span>{active.index}</span>
                <p>{active.blurb}</p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function StandardBand() {
  const principles = [
    {
      number: "01",
      title: "Useful first",
      copy: "If it does not earn its place, it does not make the edit. Simple as that.",
    },
    {
      number: "02",
      title: "Honest materials",
      copy: "Things that show their age well: wood, wool, aluminium, stone, good cotton.",
    },
    {
      number: "03",
      title: "Designed to stay",
      copy: "Fewer objects, better made, kept for longer. The opposite of a seasonal haul.",
    },
  ];

  return (
    <section className="standard" id="standard">
      <div className="container standard__inner">
        <div className="standard__lead">
          <p className="eyebrow">The Shopii standard</p>
          <h2>
            Buy less.
            <br />
            Choose <em>well.</em>
            <br />
            Let it age.
          </h2>
          <p className="standard__copy">
            A shop should feel like a point of view, not an inventory. Every
            object here has been chosen for how it works, how it wears, and
            whether it is worth the room it takes up.
          </p>
        </div>

        <ol className="standard__list">
          {principles.map((principle) => (
            <li key={principle.number}>
              <span className="standard__number">{principle.number}</span>
              <div>
                <h3>{principle.title}</h3>
                <p>{principle.copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function RoomFeature({ picks, category }) {
  return (
    <section className="room">
      <div className="container room__grid">
        <figure className="room__figure">
          <img
            src="/images/editorial/reading-room.jpg"
            alt="A calm interior in warm natural light"
            loading="lazy"
          />
          <figcaption>
            <span>The reading room</span>
            <span>Assembled slowly</span>
          </figcaption>
        </figure>

        <div className="room__copy">
          <p className="eyebrow">A room, assembled</p>
          <h2>For the hours after the day is done.</h2>
          <p>
            A warm pool of light. A pot for the fern. A frame for the people you
            keep close. The best rooms are not bought in a weekend — they are
            assembled over years, one considered object at a time.
          </p>

          <ul className="room__picks">
            {picks.map((product) => (
              <li key={product.productId}>
                <Link to={`/shop/${product.productId}`}>
                  <span>{product.name}</span>
                  <span>{product.brandName}</span>
                  <Price amount={product.soldPrice ?? product.meta.price} />
                </Link>
              </li>
            ))}
          </ul>

          <Link
            to={category ? `/shop?category=${category.id}` : "/shop"}
            className="btn btn--outline"
          >
            Shop {category?.name ?? "the edit"}
          </Link>
        </div>
      </div>
    </section>
  );
}
