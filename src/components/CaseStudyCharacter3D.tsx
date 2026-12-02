"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useGLTF } from "@react-three/drei";
import { Rotate3d } from "lucide-react";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";
import type { CaseStudyModalData } from "@/data/site-data";

// Pre-computed anatomical local quaternions relative to Ready Player Me Mixamo shoulders
const Q_WAVE_ARM = new THREE.Quaternion(0.2596, 0.721, 0.0299, 0.6418).normalize();
const Q_WAVE_FORE_BASE = new THREE.Quaternion(0, 0, -0.7986, 0.6018).normalize();

const Q_THUMB_ARM = new THREE.Quaternion(0.5573, 0.3642, -0.0105, 0.7461).normalize();
const Q_THUMB_FORE = new THREE.Quaternion(0, 0, -0.7345, 0.6786).normalize();

const Q_PALM_ARM = new THREE.Quaternion(0.5219, 0.4642, 0.0451, 0.7142).normalize();
const Q_PALM_FORE = new THREE.Quaternion(0, 0, -0.5851, 0.811).normalize();

const Q_PRES_R_ARM = new THREE.Quaternion(0.5072, 0.4357, 0.005, 0.7435).normalize();
const Q_PRES_R_FORE = new THREE.Quaternion(0, 0, -0.6249, 0.7807).normalize();
const Q_PRES_L_ARM = new THREE.Quaternion(-0.5091, 0.3775, -0.0601, -0.7711).normalize();
const Q_PRES_L_FORE = new THREE.Quaternion(0, 0, 0.6249, 0.7807).normalize();

const FINGER_CURL_NAMES = [
  "RightHandIndex1",
  "RightHandIndex2",
  "RightHandMiddle1",
  "RightHandMiddle2",
  "RightHandRing1",
  "RightHandRing2",
  "RightHandPinky1",
  "RightHandPinky2",
];

function smoothStepEnvelope(t: number, start: number, peakIn: number, peakOut: number, end: number): number {
  if (t <= start || t >= end) return 0;
  if (t < peakIn) {
    const p = (t - start) / Math.max(0.001, peakIn - start);
    return p * p * (3 - 2 * p);
  }
  if (t <= peakOut) return 1;
  const p = 1 - (t - peakOut) / Math.max(0.001, end - peakOut);
  return p * p * (3 - 2 * p);
}

interface HumanAvatarProps {
  projectId: CaseStudyModalData["id"];
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  hoverTriggerCount: number;
  scrollRef: React.MutableRefObject<number>;
}

function HumanAvatar({
  projectId,
  pointerRef,
  hoverTriggerCount,
  scrollRef,
}: HumanAvatarProps) {
  const avatarGltf = useGLTF("/models/ad-vridhi-avatar.glb");
  const idleGltf = useGLTF("/models/idle.glb");

  // Clone skeleton safely per instance so cleanup/disposal never breaks cached GLTF
  const scene = useMemo(() => cloneSkeleton(avatarGltf.scene), [avatarGltf.scene]);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastHoverCountRef = useRef(0);
  const hoverWaveTimerRef = useRef(0);

  // Reusable math scratch objects (zero per-frame allocations)
  const scratchQ = useMemo(() => new THREE.Quaternion(), []);
  const scratchEuler = useMemo(() => new THREE.Euler(), []);
  const scratchFingerQ = useMemo(() => new THREE.Quaternion(), []);

  // Collect bone and morph-target references once
  const rigRefs = useMemo(() => {
    const bones: Record<string, THREE.Object3D> = {};
    const morphMeshes: THREE.Mesh[] = [];

    scene.traverse((obj) => {
      if ((obj as THREE.Bone).isBone || obj.type === "Bone") {
        bones[obj.name] = obj;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Subtle Ad-Vridhi smart-casual purple tint on top garment only
        const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (mat && mat.name === "Wolf3D_Outfit_Top") {
          const clonedMat = mat.clone();
          clonedMat.color.set("#CFC0FF");
          clonedMat.roughness = Math.max(mat.roughness ?? 0.65, 0.55);
          mesh.material = clonedMat;
        }

        if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
          morphMeshes.push(mesh);
        }
      }
    });

    return { bones, morphMeshes };
  }, [scene]);

  // Setup AnimationMixer with natural standing idle mocap clip
  useEffect(() => {
    const mixer = new THREE.AnimationMixer(scene);
    mixerRef.current = mixer;

    const clip = idleGltf.animations?.[0];
    if (clip) {
      const action = mixer.clipAction(clip);
      action.play();
    }

    startTimeRef.current = null;

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(scene);
      mixerRef.current = null;

      // Dispose cloned outfit material cleanly
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = (obj as THREE.Mesh).material as THREE.Material;
          if (m && m.name === "Wolf3D_Outfit_Top") {
            m.dispose();
          }
        }
      });
    };
  }, [scene, idleGltf]);

  // Trigger short friendly hover wave when user hovers over the character
  useEffect(() => {
    if (hoverTriggerCount > lastHoverCountRef.current) {
      lastHoverCountRef.current = hoverTriggerCount;
      hoverWaveTimerRef.current = 2.6;
    }
  }, [hoverTriggerCount]);

  // Reset greeting sequence when switching between the 4 case study projects
  useEffect(() => {
    startTimeRef.current = null;
    hoverWaveTimerRef.current = 0;
  }, [projectId]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (startTimeRef.current === null) {
      startTimeRef.current = clock.getElapsedTime();
    }
    const elapsed = clock.getElapsedTime() - startTimeRef.current;

    // 1. Base motion-captured human idle (breathing + relaxed shoulders + weight shift)
    if (mixerRef.current) {
      mixerRef.current.update(dt);
    }

    // Countdown optional hover greeting timer
    if (hoverWaveTimerRef.current > 0) {
      hoverWaveTimerRef.current = Math.max(0, hoverWaveTimerRef.current - dt);
    }

    // 2. Choreographed 12s natural cycle:
    // 0.0 - 1.6s: Step 1 Idle
    // 1.6 - 4.8s: Step 2 Greeting (turn toward viewer, smile, friendly wave)
    // 4.8 - 8.6s: Step 3 Project-Specific Welcome Gesture
    // 8.6 - 12.0s: Step 4 Return smoothly to Idle
    const cycle = elapsed % 12.0;

    const waveWeight = Math.max(
      smoothStepEnvelope(cycle, 1.4, 2.1, 4.1, 4.9),
      hoverWaveTimerRef.current > 0
        ? smoothStepEnvelope(2.6 - hoverWaveTimerRef.current, 0, 0.45, 1.95, 2.6)
        : 0
    );
    const gestureWeight =
      hoverWaveTimerRef.current > 0
        ? 0
        : smoothStepEnvelope(cycle, 4.7, 5.4, 7.9, 8.8);

    const { bones, morphMeshes } = rigRefs;
    const rightArm = bones.RightArm;
    const rightFore = bones.RightForeArm;
    const rightHand = bones.RightHand;
    const leftArm = bones.LeftArm;
    const leftFore = bones.LeftForeArm;
    const head = bones.Head;
    const neck = bones.Neck;
    const leftEye = bones.LeftEye;
    const rightEye = bones.RightEye;

    // 3. Apply smooth skeletal wave or project-specific secondary gesture
    if (rightArm && rightFore) {
      if (waveWeight > 0.001) {
        rightArm.quaternion.slerp(Q_WAVE_ARM, waveWeight);
        // Gentle lateral wave oscillation on forearm + slight wrist tilt
        const waveSwing = Math.sin(elapsed * 6.5) * 0.22 * waveWeight;
        scratchEuler.set(0, 0, waveSwing);
        scratchQ.copy(Q_WAVE_FORE_BASE).multiply(
          scratchFingerQ.setFromEuler(scratchEuler)
        );
        rightFore.quaternion.slerp(scratchQ, waveWeight);

        if (rightHand) {
          scratchEuler.set(0, 0, waveSwing * 0.65);
          scratchQ.setFromEuler(scratchEuler);
          rightHand.quaternion.multiply(
            scratchFingerQ.identity().slerp(scratchQ, waveWeight)
          );
        }
      } else if (gestureWeight > 0.001) {
        if (projectId === "solitaire") {
          // Confident Thumbs-Up
          rightArm.quaternion.slerp(Q_THUMB_ARM, gestureWeight);
          rightFore.quaternion.slerp(Q_THUMB_FORE, gestureWeight);
          // Curl index..pinky fingers while keeping thumb extended up
          FINGER_CURL_NAMES.forEach((name) => {
            const finger = bones[name];
            if (finger) {
              scratchEuler.set(0, 0, 1.25);
              scratchQ.setFromEuler(scratchEuler);
              finger.quaternion.slerp(scratchQ, gestureWeight);
            }
          });
        } else if (projectId === "stitchery") {
          // Elegant Open-Palm Welcome
          rightArm.quaternion.slerp(Q_PALM_ARM, gestureWeight);
          rightFore.quaternion.slerp(Q_PALM_FORE, gestureWeight);
          if (rightHand) {
            scratchEuler.set(0.15, -0.45, -0.2);
            scratchQ.setFromEuler(scratchEuler);
            rightHand.quaternion.multiply(
              scratchFingerQ.identity().slerp(scratchQ, gestureWeight)
            );
          }
        } else if (projectId === "techwealth") {
          // Welcoming Presenter-Style Two-Arm Gesture
          rightArm.quaternion.slerp(Q_PRES_R_ARM, gestureWeight);
          rightFore.quaternion.slerp(Q_PRES_R_FORE, gestureWeight);
          if (leftArm && leftFore) {
            leftArm.quaternion.slerp(Q_PRES_L_ARM, gestureWeight);
            leftFore.quaternion.slerp(Q_PRES_L_FORE, gestureWeight);
          }
        }
      }
    }

    // 4. Cursor-following Head, Neck & Eye Gaze + Natural Nod & Blinking
    const px = THREE.MathUtils.clamp(pointerRef.current.x, -1, 1);
    const py = THREE.MathUtils.clamp(pointerRef.current.y, -1, 1);
    const scrollBias = scrollRef.current * 0.08;

    // Thoughtful Nod (stronger for Daydream Epoxy, subtle welcome nod for others)
    let nodPitch = 0;
    if (gestureWeight > 0.01) {
      if (projectId === "daydream") {
        nodPitch = Math.sin((cycle - 4.7) * 3.8) * 0.16 * gestureWeight;
      } else {
        nodPitch = Math.sin((cycle - 4.7) * 2.4) * 0.07 * gestureWeight;
      }
    }

    if (neck) {
      scratchEuler.set(
        -py * 0.07 + nodPitch * 0.35 + scrollBias,
        px * 0.12,
        0
      );
      scratchQ.setFromEuler(scratchEuler);
      neck.quaternion.multiply(scratchQ);
    }

    if (head) {
      scratchEuler.set(
        -py * 0.11 + nodPitch * 0.65,
        px * 0.18,
        0
      );
      scratchQ.setFromEuler(scratchEuler);
      head.quaternion.multiply(scratchQ);
    }

    // Eye cursor tracking + subtle natural blink when blink morphs exist
    const blinkPhase = clock.getElapsedTime() % 4.4;
    const blinkAmount = blinkPhase > 4.24 ? Math.sin(((blinkPhase - 4.24) / 0.16) * Math.PI) : 0;

    if (leftEye) {
      scratchEuler.set(-py * 0.12, px * 0.16, 0);
      leftEye.quaternion.multiply(scratchQ.setFromEuler(scratchEuler));
    }
    if (rightEye) {
      scratchEuler.set(-py * 0.12, px * 0.16, 0);
      rightEye.quaternion.multiply(scratchQ.setFromEuler(scratchEuler));
    }

    // 5. Natural Smile & Optional Blink Morph Targets
    const targetSmile = Math.max(
      0.18,
      Math.min(0.62, (waveWeight + gestureWeight) * 0.52 + (hoverWaveTimerRef.current > 0 ? 0.45 : 0))
    );
    morphMeshes.forEach((mesh) => {
      const smileIdx = mesh.morphTargetDictionary?.mouthSmile;
      if (smileIdx !== undefined && mesh.morphTargetInfluences) {
        mesh.morphTargetInfluences[smileIdx] = THREE.MathUtils.lerp(
          mesh.morphTargetInfluences[smileIdx],
          targetSmile,
          0.1
        );
      }
      const blinkL = mesh.morphTargetDictionary?.eyeBlinkLeft;
      const blinkR = mesh.morphTargetDictionary?.eyeBlinkRight;
      if (blinkL !== undefined && mesh.morphTargetInfluences) {
        mesh.morphTargetInfluences[blinkL] = blinkAmount;
      }
      if (blinkR !== undefined && mesh.morphTargetInfluences) {
        mesh.morphTargetInfluences[blinkR] = blinkAmount;
      }
    });
  });

  return <primitive object={scene} position={[0, -0.92, 0]} scale={1} />;
}

export function CaseStudyCharacter3D({
  projectId,
  fallbackImage,
  brandName,
  scrollRef,
  active,
}: {
  projectId: CaseStudyModalData["id"];
  fallbackImage: string;
  brandName: string;
  scrollRef: React.MutableRefObject<number>;
  active: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [hoverTriggerCount, setHoverTriggerCount] = useState(0);
  const [canWebGL, setCanWebGL] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) setCanWebGL(false);
    } catch {
      setCanWebGL(false);
    }
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  const handleCharacterHover = () => {
    setHoverTriggerCount((c) => c + 1);
  };

  const fallbackEl = (
    <img
      src={fallbackImage}
      alt={`3D digital marketing professional illustration for ${brandName}`}
      width={1024}
      height={1024}
      className="h-full w-full object-cover"
    />
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerEnter={handleCharacterHover}
      className="relative h-72 w-full cursor-grab overflow-hidden rounded-3xl bg-gradient-to-b from-[#F5F2FF] via-[#FAF8FF] to-[#F3EDFF] active:cursor-grabbing lg:h-full lg:min-h-[460px]"
    >
      <span className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-brand-purple/20 bg-white/85 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-brand-deep shadow-xs backdrop-blur-sm">
        <Rotate3d className="h-3.5 w-3.5 text-brand-purple" />
        Interactive 3D • Drag 360°
      </span>

      <span className="pointer-events-none absolute bottom-3 left-4 right-4 z-10 text-center text-[10px] font-medium text-brand-muted">
        Illustrative 3D brand character (not a representation of real staff or clients)
      </span>

      {!canWebGL || reducedMotion || !active ? (
        fallbackEl
      ) : (
        <WebGLErrorBoundary fallback={fallbackEl}>
          <Canvas
            dpr={[1, 1.5]}
            shadows
            camera={{ position: [0, 0.14, 3.65], fov: 38 }}
            frameloop={active ? "always" : "never"}
            gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
          >
            {/* Soft Studio Lighting */}
            <ambientLight intensity={1.05} color="#ffffff" />
            <hemisphereLight args={["#F5F0FF", "#F8D7F4", 0.85]} />
            <directionalLight
              position={[2.5, 4.5, 3.5]}
              intensity={1.5}
              color="#ffffff"
              castShadow
              shadow-mapSize-width={512}
              shadow-mapSize-height={512}
            />
            <directionalLight position={[-3, 2, -2]} intensity={0.65} color="#D8CCFF" />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.08}
              target={[0, -0.02, 0]}
              minPolarAngle={Math.PI / 2.6}
              maxPolarAngle={Math.PI / 1.9}
            />

            <Suspense fallback={null}>
              <HumanAvatar
                projectId={projectId}
                pointerRef={pointerRef}
                hoverTriggerCount={hoverTriggerCount}
                scrollRef={scrollRef}
              />
            </Suspense>

            <ContactShadows
              position={[0, -0.92, 0]}
              opacity={0.28}
              scale={3.5}
              blur={2.2}
              far={2.5}
              color="#39208C"
            />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
