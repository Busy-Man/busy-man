import * as THREE from "../vendor/three.module.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";

const modelUnitCache = {};

// 코드 팔레트를 적용하는 구형 에셋용 로더.
export function loadModelUnit(url, partColor) {
  if (!modelUnitCache[url]) {
    modelUnitCache[url] = new Promise((resolve, reject) => {
      new GLTFLoader().load(
        url,
        (gltf) => {
          const raw = gltf.scene;
          raw.traverse((child) => {
            if (!child.isMesh) return;
            const name = child.name.replace(/_\d+$/, "");
            const color = partColor[name];
            child.material = new THREE.MeshStandardMaterial({
              color: color !== undefined ? color : 0xcfd4da,
              side: THREE.DoubleSide,
            });
          });
          resolve(normalizeUnit(raw));
        },
        undefined,
        reject,
      );
    });
  }
  return modelUnitCache[url];
}

// GLB 내부 Material·Texture를 그대로 쓰는 완성 에셋용 로더.
export function loadTexturedModelUnit(url) {
  if (!modelUnitCache[url]) {
    modelUnitCache[url] = new Promise((resolve, reject) => {
      new GLTFLoader().load(
        url,
        (gltf) => resolve(normalizeUnit(gltf.scene)),
        undefined,
        reject,
      );
    });
  }
  return modelUnitCache[url];
}

function normalizeUnit(raw) {
  const box = new THREE.Box3().setFromObject(raw);
  raw.position.set(
    -(box.min.x + box.max.x) / 2,
    -box.min.y,
    -(box.min.z + box.max.z) / 2,
  );
  const unit = new THREE.Group();
  unit.add(raw);
  return {
    unit,
    width: box.max.x - box.min.x,
    height: box.max.y - box.min.y,
    depth: box.max.z - box.min.z,
  };
}

export function makeInstanceMatrix(x, z, rotationY, scaleX, scaleY, scaleZ) {
  const quaternion = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    rotationY,
  );
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, 0, z),
    quaternion,
    new THREE.Vector3(scaleX, scaleY, scaleZ),
  );
}

// 같은 GLB의 정적 복제본을 메시 파트별 InstancedMesh 하나로 합친다.
// clone(true)는 복제 수 × 메시 수만큼 드로우콜이 생기지만, 이 방식은 메시 수만 남는다.
export function addInstancedCopies(scene, unit, transforms) {
  if (!transforms.length) return;
  unit.updateMatrixWorld(true);
  unit.traverse((child) => {
    if (!child.isMesh || !child.visible) return;
    const instances = new THREE.InstancedMesh(
      child.geometry,
      child.material,
      transforms.length,
    );
    const localMatrix = child.matrixWorld.clone();
    for (let i = 0; i < transforms.length; i++) {
      instances.setMatrixAt(i, transforms[i].clone().multiply(localMatrix));
    }
    instances.name = `${child.name || "mesh"}_instances`;
    instances.castShadow = child.castShadow;
    instances.receiveShadow = child.receiveShadow;
    instances.instanceMatrix.needsUpdate = true;
    instances.computeBoundingSphere();
    scene.add(instances);
  });
}
