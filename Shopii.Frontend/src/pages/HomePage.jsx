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
import { useLanguage } from "../context/LanguageContext.jsx";

function heroFromProducts(products) {
  return (
    products.find((product) => product.meta.featured === 1) ??
    products[0] ??
    null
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
  const { t } = useLanguage();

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
            <p className="eyebrow">
              {t("home.docTagline", { volume: SITE.volume })}
            </p>
            <h1 className="hero__title">
              {t("home.hero.titleBefore")}
              <span>
                <em>{t("home.hero.titleEm")}</em> {t("home.hero.titleAfter")}
              </span>
            </h1>
            <p className="hero__lede">{t("home.hero.body")}</p>
            <div className="hero__actions">
              <Link to="/shop" className="btn btn--dark">
                {t("home.hero.primary")}
              </Link>
              <Link to="/#standard" className="text-link">
                {t("home.hero.secondary")} <Icon name="arrow-right" size={15} />
              </Link>
            </div>
            <dl className="hero__stats">
              <div>
                <dt>
                  {String(products.length).padStart(
                    2,
                    t("catalog.minPlaceholder"),
                  )}
                </dt>
                <dd>{t("home.stats.objects")}</dd>
              </div>
              <div>
                <dt>{navCategories.length}</dt>
                <dd>{t("home.stats.departments")}</dd>
              </div>
              <div>
                <dt>{t("home.stats.no")}</dt>
                <dd>{t("home.stats.season")}</dd>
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
                      alt={t("home.hero.alt", {
                        name: hero.name,
                        brand: hero.meta.brandName,
                      })}
                      className="hero__image"
                      priority
                    />
                  </Link>
                  <span className="hero__index">{t("home.stats.cover")}</span>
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
                  <div
                    className="media-fallback hero__image"
                    role="img"
                    aria-label={t("common.brand")}
                  >
                    <span>{t("common.brand")}</span>
                  </div>
                  <span className="hero__index">{t("home.stats.cover")}</span>
                  <div className="hero__caption">
                    <span>{t("home.loading")}</span>
                  </div>
                </>
              )}
            </div>
            <span className="hero__stamp" aria-hidden="true">
              {t("common.brand")}
              <span>SS / 26</span>
            </span>
          </div>
        </div>
      </section>

      <div className="ticker" aria-label={t("home.stats.departments")}>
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
              title={t("home.errorTitle")}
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
              eyebrow={t("home.new.eyebrow")}
              title={t("home.new.title")}
              action={
                <Link to="/shop?sort=newest" className="text-link">
                  {t("home.new.action")} <Icon name="arrow-right" size={15} />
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
                eyebrow={t("home.new.eyebrow")}
                title={t("home.new.title")}
                action={
                  <Link to="/shop?sort=newest" className="text-link">
                    {t("home.new.action")} <Icon name="arrow-right" size={15} />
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
                eyebrow={t("home.wanted.eyebrow")}
                title={t("home.wanted.title")}
                action={
                  <Link to="/shop?sort=rating" className="text-link">
                    {t("home.wanted.action")}{" "}
                    <Icon name="arrow-right" size={15} />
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
  const { t } = useLanguage();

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
          eyebrow={t("common.department", { count: categories.length })}
          title={t("home.room.title")}
          action={
            <Link to="/shop" className="text-link">
              {t("home.room.action")} <Icon name="arrow-right" size={15} />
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
  const { t } = useLanguage();

  const principles = [
    {
      number: t("home.principles.01.no"),
      title: t("home.principles.01.title"),
      copy: t("home.principles.01.body"),
    },
    {
      number: t("home.principles.02.no"),
      title: t("home.principles.02.title"),
      copy: t("home.principles.02.body"),
    },
    {
      number: t("home.principles.03.no"),
      title: t("home.principles.03.title"),
      copy: t("home.principles.03.body"),
    },
  ];

  return (
    <section className="standard" id="standard">
      <div className="container standard__inner">
        <div className="standard__lead">
          <p className="eyebrow">{t("home.standard.eyebrow")}</p>
          <h2>
            {t("home.standard.title1")}
            <br />
            {t("home.standard.title2Before")}{" "}
            <em>{t("home.standard.title2Em")}</em>
            <br />
            {t("home.standard.title3")}
          </h2>
          <p className="standard__copy">{t("home.standard.body")}</p>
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
  const { t } = useLanguage();

  return (
    <section className="room">
      <div className="container room__grid">
        <figure className="room__figure">
          <img
            src="/images/editorial/reading-room.jpg"
            alt={t("home.editorial.alt")}
            loading="lazy"
          />
          <figcaption>
            <span>{t("home.editorial.title")}</span>
            <span>{t("home.editorial.eyebrow")}</span>
          </figcaption>
        </figure>

        <div className="room__copy">
          <p className="eyebrow">{t("home.editorial.heading")}</p>
          <h2>{t("home.editorial.lede")}</h2>
          <p>{t("home.editorial.body")}</p>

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
            {category
              ? t("home.departments.shop", { category: category.name })
              : t("home.departments.shopEdit")}
          </Link>
        </div>
      </div>
    </section>
  );
}
