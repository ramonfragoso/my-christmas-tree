import { CREDIT_GROUPS, MODEL_GROUP, MUSIC_GROUP, SOUND_GROUP, X_PROFILE } from "./credits"
import { XLink, XLogo } from "./XLink"
import "./credits.css"

export function CreditsPage() {
  return (
    <>
      <XLink className="credits-maker">
        <span className="credits-badge">
          <XLogo />
        </span>
        <span>
          <span className="credits-note">A game by</span>
          <span className="credits-handle ui-title">{X_PROFILE.handle}</span>
          <span className="credits-note">{X_PROFILE.address}</span>
        </span>
        <span className="credits-follow">Follow</span>
      </XLink>
      <h3 className="credits-source">Materials from BlenderKit</h3>
      {CREDIT_GROUPS.map((group) => (
        <CreditList key={group.name} {...group} />
      ))}
      <CreditList {...MODEL_GROUP} />
      <h3 className="credits-source">Songs from Pixabay</h3>
      <CreditList {...MUSIC_GROUP} />
      <CreditList {...SOUND_GROUP} />
    </>
  )
}

function CreditList({ name, credits }: (typeof CREDIT_GROUPS)[number]) {
  return (
    <section className="credits-group">
      <h4 className="credits-heading ui-title">{name}</h4>
      <div className="stripe-rule" />
      <ul className="credits-list">
        {credits.map(({ work, by }) => (
          <li key={work} className="credit" tabIndex={0} data-reads>
            <span className="row-name">{work}</span>
            <span className="row-note">{by}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
