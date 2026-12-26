import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Icon } from '../components/common/Icon.jsx'
import { PageIntro } from '../components/common/PageParts.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export function CreditsPage() {
  const { t } = useLanguage()

  useDocumentTitle(t('credits.doc.title'))

  return (
    <div className="container credits-page">
      <PageIntro
        eyebrow={t('credits.doc.title')}
        title={t('credits.title')}
        lede={t('credits.lede')}
        aside={
          <div className="credits-stamp" aria-hidden="true">
            <span>{t('credits.label')}</span>
            <strong>{t('credits.stamp')}</strong>
          </div>
        }
      />

      <div className="credits-list">
        <section className="credits-entry">
          <span className="credits-entry__number">{t('credits.01.no')}</span>
          <div className="credits-entry__body">
            <h2>{t('credits.01.title')}</h2>
            <p>
              {t('credits.01.p1Start')}{' '}
              <a href="https://dummyjson.com" target="_blank" rel="noreferrer">
                {t('credits.01.p1Link')} <Icon name="arrow-up-right" size={13} />
              </a>{' '}
              {t('credits.01.p1Mid')}{' '}
              <code>public/images/products/</code>{' '}
              {t('credits.01.p1End')}
            </p>
            <p className="credits-entry__meta">
              {t('credits.01.p2Start')}{' '}
              <a href="/images/products/CREDITS.md" target="_blank" rel="noreferrer">
                {t('credits.01.p2Link')}
              </a>{' '}
              {t('credits.01.p2Mid')}{' '}
              <a href="/images/products/CREDITS.json" target="_blank" rel="noreferrer">
                {t('credits.01.p2Link2')}
              </a>
              .
            </p>
          </div>
        </section>

        <section className="credits-entry">
          <span className="credits-entry__number">{t('credits.02.no')}</span>
          <div className="credits-entry__body">
            <h2>{t('credits.02.title')}</h2>
            <p>
              {t('credits.02.p1Start')}{' '}
              <a href="https://unsplash.com" target="_blank" rel="noreferrer">
                {t('credits.02.p1Link')} <Icon name="arrow-up-right" size={13} />
              </a>{' '}
              {t('credits.02.p1Mid')}{' '}
              <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">
                {t('credits.02.p1Link2')}
              </a>
              {t('credits.02.p1End')}
            </p>
            <ul className="credits-entry__sources">
              <li>
                <span className="credits-entry__file">reading-room.jpg</span>
                <a
                  href="https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t('credits.02.source')}
                </a>
              </li>
              <li>
                <span className="credits-entry__file">desk.jpg</span>
                <a
                  href="https://images.unsplash.com/photo-1497215728101-856f4ea42174"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t('credits.02.source')}
                </a>
              </li>
            </ul>
            <p className="credits-entry__meta">
              {t('credits.02.note')}
            </p>
          </div>
        </section>

        <section className="credits-entry">
          <span className="credits-entry__number">{t('credits.03.no')}</span>
          <div className="credits-entry__body">
            <h2>{t('credits.03.title')}</h2>
            <p>
              {t('credits.03.p1Start')} <strong>{t('credits.03.name')}</strong>{' '}
              {t('credits.03.p1Mid')}{' '}
              <a href="https://openfontlicense.org" target="_blank" rel="noreferrer">
                {t('credits.03.p1Link')}
              </a>{' '}
              {t('credits.03.p1End')}
            </p>
            <ul className="credits-entry__sources">
              <li>
                <span className="credits-entry__file">{t('credits.03.name')}</span>
                <span>
                  <a
                    href="https://github.com/IBM/plex/blob/master/LICENSE.txt"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t('credits.03.licence')}
                  </a>
                  <span aria-hidden="true"> · </span>
                  <a
                    href="https://github.com/IBM/plex"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t('credits.03.source')}
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </section>

        <section className="credits-entry">
          <span className="credits-entry__number">{t('credits.04.no')}</span>
          <div className="credits-entry__body">
            <h2>{t('credits.04.title')}</h2>
            <p>
              {t('credits.04.body')}
            </p>
          </div>
        </section>

        <section className="credits-entry">
          <span className="credits-entry__number">{t('credits.05.no')}</span>
          <div className="credits-entry__body">
            <h2>{t('credits.05.title')}</h2>
            <p>
              {t('credits.05.body')}
            </p>
            <p className="credits-entry__meta">
              {t('credits.05.actionStart')} <Link to="/#standard">{t('credits.05.actionLink')}</Link>{t('credits.05.actionEnd')}
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
