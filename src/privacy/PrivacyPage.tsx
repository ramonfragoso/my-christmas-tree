import type { ReactNode } from "react"
import { X_PROFILE } from "@/credits/credits"
import { XLink } from "@/credits/XLink"
import { knownTrialPlayer } from "@/timeTrial/trialPlayer"
import "./privacy.css"

export function PrivacyPage() {
  const player = knownTrialPlayer()

  return (
    <>
      <Topic title="On this device">
        Your Options, clothes, Stars, Checkpoint, player ID and the name you last used stay in this
        browser. Clear the site data to remove them.
      </Topic>
      <Topic title="Time Trial">
        Each finished attempt is stored with its times, device type, clothes, the path you ran and
        your player ID, a random number. If you save it, everyone can see the name, time and ghost.
        Don&apos;t use your real name.
      </Topic>
      <Topic title="Against cheating">
        The server turns your IP address into a scrambled code and keeps it for about 30 days, to
        limit spam and block cheaters. The address itself is not stored with your times.
      </Topic>
      <Topic title="Statistics">
        We count visits and how the game is played: country, region and city, browser, device,
        language, and moments such as falls and finishes. Each visit gets a new random number, so we
        can&apos;t tell who came back.
      </Topic>
      <Topic title="Who handles it">
        Vercel runs the site, Neon stores the times in Frankfurt and PostHog keeps the statistics in
        the EU. Nothing is sold or used for ads.
      </Topic>
      <Topic title="See or delete your data">
        Times stay until you ask for them to go. Send a message on X and include your player ID.
        <span className="privacy-player">
          {player ?? "No player ID yet: you get one with your first attempt"}
        </span>
        <XLink className="privacy-contact">{X_PROFILE.address}</XLink>
      </Topic>
    </>
  )
}

function Topic({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="privacy-topic" tabIndex={0} data-reads>
      <h3 className="privacy-heading ui-title">{title}</h3>
      <div>{children}</div>
    </section>
  )
}
