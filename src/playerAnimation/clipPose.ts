import { type Bone, type Object3D, Quaternion, Vector3 } from "three"

type BonePose = {
  bone: Object3D
  position: Vector3
  quaternion: Quaternion
  scale: Vector3
}

export class ClipPose {
  private readonly poses: BonePose[] = []

  constructor(model: Object3D) {
    model.traverse((object) => {
      if (!(object as Bone).isBone) return
      this.poses.push({
        bone: object,
        position: object.position.clone(),
        quaternion: object.quaternion.clone(),
        scale: object.scale.clone(),
      })
    })
  }

  remember() {
    for (const pose of this.poses) {
      pose.position.copy(pose.bone.position)
      pose.quaternion.copy(pose.bone.quaternion)
      pose.scale.copy(pose.bone.scale)
    }
  }

  restore() {
    for (const pose of this.poses) {
      pose.bone.position.copy(pose.position)
      pose.bone.quaternion.copy(pose.quaternion)
      pose.bone.scale.copy(pose.scale)
    }
  }
}
