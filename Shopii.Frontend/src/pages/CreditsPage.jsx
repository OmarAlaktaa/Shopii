import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Icon } from '../components/common/Icon.jsx'
import { PageIntro } from '../components/common/PageParts.jsx'

export function CreditsPage() {
  useDocumentTitle('Credits & licences')

  return (
    <div className="container credits-page">
      <PageIntro
        eyebrow="Credits & licences"
        title="A short, honest ledger."
        lede="Shopii is a carefully built storefront experience. The interface and API integration are original work; photography and typefaces come from credited public sources."
        aside={
          <div className="credits-stamp" aria-hidden="true">
            <span>Credits</span>
            <strong>01 – 05</strong>
          </div>
        }
      />

      <div className="credits-list">
        <section className="credits-entry">
          <span className="credits-entry__number">01</span>
          <div className="credits-entry__body">
            <h2>Product photography</h2>
            <p>
              Product photography is sourced from a public{' '}
              <a href="https://dummyjson.com" target="_blank" rel="noreferrer">
                DummyJSON <Icon name="arrow-up-right" size={13} />
              </a>{' '}
              product feed. Each image corresponds to a matching catalogue record. Files are stored locally in{' '}
              <code>public/images/products/</code> so the storefront does not depend on a third-party image host at runtime.
            </p>
            <p className="credits-entry__meta">
              The full source list, including source URLs, is available in{' '}
              <a href="/images/products/CREDITS.md" target="_blank" rel="noreferrer">
                the product image credits
              </a>{' '}
              and{' '}
              <a href="/images/products/CREDITS.json" target="_blank" rel="noreferrer">
                its JSON companion
              </a>
              .
            </p>
          </div>
        </section>

        <section className="credits-entry">
          <span className="credits-entry__number">02</span>
          <div className="credits-entry__body">
            <h2>Editorial interiors</h2>
            <p>
              Two editorial photographs appear on the home page and sign-in screen. They are from{' '}
              <a href="https://unsplash.com" target="_blank" rel="noreferrer">
                Unsplash <Icon name="arrow-up-right" size={13} />
              </a>{' '}
              and are used under the{' '}
              <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">
                Unsplash License
              </a>
              . Images have been resized and stored locally.
            </p>
            <ul className="credits-entry__sources">
              <li>
                <span className="credits-entry__file">reading-room.jpg</span>
                <a
                  href="https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e"
                  target="_blank"
                  rel="noreferrer"
                >
                  Unsplash source
                </a>
              </li>
              <li>
                <span className="credits-entry__file">desk.jpg</span>
                <a
                  href="https://images.unsplash.com/photo-1497215728101-856f4ea42174"
                  target="_blank"
                  rel="noreferrer"
                >
                  Unsplash source
                </a>
              </li>
            </ul>
            <p className="credits-entry__meta">
              Unsplash does not require attribution under its licence; this credit is provided as a courtesy. Photographs do not imply endorsement of Shopii.
            </p>
          </div>
        </section>

        <section className="credits-entry">
          <span className="credits-entry__number">03</span>
          <div className="credits-entry__body">
            <h2>Typefaces</h2>
            <p>
              The display and interface typeface is <strong>IBM Plex Serif</strong> by IBM. It is licensed under the{' '}
              <a href="https://openfontlicense.org" target="_blank" rel="noreferrer">
                SIL Open Font License 1.1
              </a>{' '}
              and is loaded from Google Fonts.
            </p>
            <ul className="credits-entry__sources">
              <li>
                <span className="credits-entry__file">IBM Plex Serif</span>
                <span>
                  <a
                    href="https://github.com/IBM/plex/blob/master/LICENSE.txt"
                    target="_blank"
                    rel="noreferrer"
                  >
                    licence
                  </a>
                  <span aria-hidden="true"> · </span>
                  <a
                    href="https://github.com/IBM/plex"
                    target="_blank"
                    rel="noreferrer"
                  >
                    source
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </section>

        <section className="credits-entry">
          <span className="credits-entry__number">04</span>
          <div className="credits-entry__body">
            <h2>Product names &amp; brands</h2>
            <p>
              Product names, brand names, and trademarks belong to their respective owners. They appear here for identification purposes only and do not imply partnership, sponsorship, or endorsement.
            </p>
          </div>
        </section>

        <section className="credits-entry">
          <span className="credits-entry__number">05</span>
          <div className="credits-entry__body">
            <h2>The application</h2>
            <p>
              This storefront is built with React, Vite, and React Router, using custom styles. The design, copy, and application logic are original to this project.
            </p>
            <p className="credits-entry__meta">
              Learn more on the <Link to="/#standard">Shopii standard</Link> page.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
