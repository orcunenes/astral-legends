import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type ThreeCharacterProps = {
  model: string;
  animation?: string;
  facing?: "front" | "left" | "right";
  className?: string;
  accent?: string;
};

export function ThreeCharacter({
  model,
  animation = "Idle",
  facing = "front",
  className = "",
  accent = "#7bcfff",
}: ThreeCharacterProps) {
  const host = useRef<HTMLDivElement>(null);
  const animationName = useRef(animation);

  useEffect(() => {
    animationName.current = animation;
  }, [animation]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 50);
    camera.position.set(0, 1.35, 7.6);
    camera.lookAt(0, 1.25, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    element.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xbfe4ff, 0x18101e, 2.25));
    const key = new THREE.DirectionalLight(0xffe3ac, 5.4);
    key.position.set(-3, 5, 4);
    key.castShadow = true;
    scene.add(key);
    const rim = new THREE.PointLight(accent, 14, 8);
    rim.position.set(2.7, 2.6, -1.8);
    scene.add(rim);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 48),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.15, depthWrite: false }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.015;
    scene.add(floor);

    const mixerClock = new THREE.Timer();
    mixerClock.connect(document);
    let mixer: THREE.AnimationMixer | null = null;
    let current: THREE.AnimationAction | null = null;
    let character: THREE.Group | null = null;
    let disposed = false;
    let frame = 0;

    new GLTFLoader().load(model, (gltf) => {
      if (disposed) return;
      character = gltf.scene;
      character.rotation.y = facing === "right" ? -0.42 : facing === "left" ? 0.42 : 0;
      character.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.castShadow = true;
        object.receiveShadow = true;
        const material = object.material as THREE.MeshStandardMaterial;
        if (material?.isMeshStandardMaterial) {
          material.metalness = Math.max(material.metalness, 0.16);
          material.roughness = Math.min(material.roughness, 0.62);
        }
      });

      const source = new THREE.Box3().setFromObject(character);
      const size = source.getSize(new THREE.Vector3());
      const scale = 2.78 / Math.max(size.y, 0.01);
      character.scale.setScalar(scale);
      const fitted = new THREE.Box3().setFromObject(character);
      const center = fitted.getCenter(new THREE.Vector3());
      character.position.set(-center.x, -fitted.min.y, -center.z);
      scene.add(character);

      mixer = new THREE.AnimationMixer(character);
      const play = (name: string, fade = 0) => {
        if (!mixer) return;
        const clip =
          gltf.animations.find((item) => item.name === name) ??
          gltf.animations.find((item) => item.name === "Idle") ??
          gltf.animations[0];
        if (!clip) return;
        const next = mixer.clipAction(clip);
        next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);
        if (name.startsWith("Death")) {
          next.setLoop(THREE.LoopOnce, 1);
          next.clampWhenFinished = true;
        }
        if (current && current !== next) current.fadeOut(Math.max(fade, 0.12));
        next.fadeIn(Math.max(fade, 0.12)).play();
        current = next;
      };

      play(animationName.current);
      let lastName = animationName.current;
      const watch = window.setInterval(() => {
        if (animationName.current !== lastName) {
          lastName = animationName.current;
          play(lastName, 0.18);
        }
      }, 80);
      element.dataset.animationWatcher = String(watch);
    });

    const resize = () => {
      const width = Math.max(1, element.clientWidth);
      const height = Math.max(1, element.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    const render = (timestamp: number) => {
      frame = requestAnimationFrame(render);
      mixerClock.update(timestamp);
      mixer?.update(Math.min(mixerClock.getDelta(), 0.04));
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      const watcher = Number(element.dataset.animationWatcher);
      if (watcher) window.clearInterval(watcher);
      mixer?.stopAllAction();
      mixerClock.disconnect();
      mixerClock.dispose();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry?.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          Object.values(material).forEach((value) => {
            if (value instanceof THREE.Texture) value.dispose();
          });
          material.dispose();
        });
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [accent, facing, model]);

  return <div className={`three-character ${className}`} ref={host} aria-label="Animated 3D character" />;
}
