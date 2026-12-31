import { type ReactNode, useRef } from "react"
import { changeSettings, useSettings, VOLUME_RANGE } from "@/options/settings"
import { CandyButton } from "@/ui/CandyButton"
import { CoatPanel } from "@/ui/CoatPanel"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { Slider } from "@/ui/Slider"
import { useMenuFocus } from "@/ui/useMenuFocus"
import {
  InOrderIcon,
  NextIcon,
  PlayIcon,
  PreviousIcon,
  RandomIcon,
  RepeatIcon,
  StopIcon,
  VolumeIcon,
} from "./icons"
import {
  changeSongOrder,
  nextSong,
  previousSong,
  toggleSongs,
  useSong,
  useSongOrder,
  useSongPlaying,
} from "./jukebox"
import { closeJukeboxMenu, useJukeboxMenuOpen } from "./jukeboxMenu"
import { MusicBars } from "./MusicBars"
import type { SongOrder } from "./songOrder"
import "./jukebox.css"

const ORDER_LOOKS: Record<SongOrder, { name: string; Icon: () => ReactNode }> = {
  inOrder: { name: "Songs in order", Icon: InOrderIcon },
  random: { name: "Songs at random", Icon: RandomIcon },
  repeat: { name: "Repeat this song", Icon: RepeatIcon },
}

export function JukeboxMenu() {
  return useJukeboxMenuOpen() ? <OpenJukeboxMenu /> : null
}

function OpenJukeboxMenu() {
  const panel = useRef<HTMLDivElement>(null)
  const { name, artist } = useSong()
  const playing = useSongPlaying()
  const { name: orderName, Icon: OrderIcon } = ORDER_LOOKS[useSongOrder()]
  const { musicVolume } = useSettings()

  function closeWithSound() {
    playInterfaceSound("uiBack")
    closeJukeboxMenu()
  }

  useMenuFocus(panel, { cancel: closeWithSound })

  return (
    <div className="jukebox-screen">
      <div role="presentation" className="jukebox-outside" onClick={closeWithSound} />
      <CoatPanel ref={panel} title="Music" className="jukebox-panel">
        <MusicBars />
        <div className="jukebox-keys">
          <CandyButton
            tone="gold"
            className="jukebox-key"
            aria-label={orderName}
            title={orderName}
            onClick={changeSongOrder}
          >
            <OrderIcon />
          </CandyButton>
          <CandyButton className="jukebox-key" aria-label="Previous song" onClick={previousSong}>
            <PreviousIcon />
          </CandyButton>
          <CandyButton
            tone="green"
            className="jukebox-key jukebox-play"
            aria-label={playing ? "Pause the music" : "Play the music"}
            first
            onClick={toggleSongs}
          >
            {playing ? <StopIcon /> : <PlayIcon />}
          </CandyButton>
          <CandyButton className="jukebox-key" aria-label="Next song" onClick={nextSong}>
            <NextIcon />
          </CandyButton>
        </div>
        <div className="jukebox-volume">
          <VolumeIcon volume={musicVolume} />
          <Slider
            name="Music volume"
            value={musicVolume}
            range={VOLUME_RANGE}
            onChange={(volume) => changeSettings({ musicVolume: volume })}
          />
        </div>
        <p className="jukebox-song" aria-live="polite">
          <span className="jukebox-artist">{artist}</span>
          <span className="jukebox-name">{name}</span>
        </p>
      </CoatPanel>
    </div>
  )
}
