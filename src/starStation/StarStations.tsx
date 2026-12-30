import { useFrame } from "@react-three/fiber"
import { advanceStationPower } from "./stationPower"
import { useStarStations, type StarStations as StarStationsProps } from "./useStarStations"
import { useStarTiles } from "./useStarTiles"

export function StarStations(stations: StarStationsProps) {
  useStarStations(stations)
  useFrame((_, delta) => advanceStationPower(delta))
  const inCourse = stations.props.some(({ kind }) => kind === "star-station")
  return inCourse && stations.active ? <StarTiles /> : null
}

export function StarTiles() {
  useStarTiles()
  return null
}
