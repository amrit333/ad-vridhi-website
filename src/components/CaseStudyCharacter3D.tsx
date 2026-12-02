"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useGLTF } from "@react-three/drei";
import { Rotate3d } from "lucide-react";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";
import type { CaseStudyModalData } from "@/data/site-data";

// Pre-computed anatomical local quaternions relative to Ready Player Me shoulders
const Q_RPM_WAVE_ARM = new THREE.Quaternion(0.2596, 0.721, 0.0299, 0.6418).normalize();
const Q_RPM_WAVE_FORE = new THREE.Quaternion(0, 0, -0.7986, 0.6018).normalize();

const Q_RPM_THUMB_ARM = new THREE.Quaternion(0.5573, 0.3642, -0.0105, 0.7461).normalize();
const Q_RPM_THUMB_FORE = new THREE.Quaternion(0, 0, -0.7345, 0.6786).normalize();

const Q_RPM_PALM_ARM = new THREE.Quaternion(0.5219, 0.4642, 0.0451, 0.7142).normalize();
const Q_RPM_PALM_FORE = new THREE.Quaternion(0, 0, -0.5851, 0.811).normalize();

const Q_RPM_PRES_R_ARM = new THREE.Quaternion(0.5072, 0.4357, 0.005, 0.7435).normalize();
const Q_RPM_PRES_R_FORE = new THREE.Quaternion(0, 0, -0.6249, 0.7807).normalize();
const Q_RPM_PRES_L_ARM = new THREE.Quaternion(-0.5091, 0.3775, -0.0601, -0.7711).normalize();
const Q_RPM_PRES_L_FORE = new THREE.Quaternion(0, 0, 0.6249, 0.7807).normalize();

const RPM_FINGER_CURL_NAMES = [
  "RightHandIndex1",
  "RightHandIndex2",
  "RightHandMiddle1",
  "RightHandMiddle2",
  "RightHandRing1",
  "RightHandRing2",
  "RightHandPinky1",
  "RightHandPinky2",
];

// Pre-computed anatomical local quaternions for Mixamo Michelle skeleton (decompose-verified)
const Q_MICHELLE_IDLE_R_ARM = new THREE.Quaternion(0.3829, 0.6216, 0.3373, 0.5943).normalize();
const Q_MICHELLE_IDLE_R_FORE = new THREE.Quaternion(0.1226, 0.01, 0.0482, 0.9912).normalize();
const Q_MICHELLE_IDLE_L_ARM = new THREE.Quaternion(0.3844, -0.6198, -0.3359, 0.596).normalize();
const Q_MICHELLE_IDLE_L_FORE = new THREE.Quaternion(0.1226, -0.01, -0.0482, 0.9912).normalize();

const Q_MICHELLE_WAVE_R_ARM = new THREE.Quaternion(-0.2377, 0.5825, -0.3974, 0.668).normalize();
const Q_MICHELLE_WAVE_R_FORE = new THREE.Quaternion(-0.0053, -0.0986, -0.388, 0.9164).normalize();

const Q_MICHELLE_PALM_R_ARM = new THREE.Quaternion(0.4813, 0.6979, 0.1126, 0.5183).normalize();
const Q_MICHELLE_PALM_R_FORE = new THREE.Quaternion(0.3288, -0.2506, -0.1803, 0.8925).normalize();
const Q_MICHELLE_PALM_L_ARM = new THREE.Quaternion(0.4765, -0.6849, -0.1663, 0.5255).normalize();
const Q_MICHELLE_PALM_L_FORE = new THREE.Quaternion(0.3289, 0.0559, 0.0503, 0.9414).normalize();

const Q_MICHELLE_PRES_R_ARM = new THREE.Quaternion(0.4697, 0.7041, 0.0606, 0.5292).normalize();
const Q_MICHELLE_PRES_R_FORE = new THREE.Quaternion(0.1911, -0.6626, -0.4525, 0.5654).normalize();
const Q_MICHELLE_PRES_L_ARM = new THREE.Quaternion(0.4718, -0.7021, -0.0595, 0.53).normalize();
const Q_MICHELLE_PRES_L_FORE = new THREE.Quaternion(-0.1911, -0.6626, -0.4525, -0.5654).normalize();

interface RpmAvatarConfig {
  modelUrl: string;
  idleUrl: string;
  expressionUrl: string;
  scale: number;
  signature: "thumbsUp" | "thoughtfulNod" | "presenter";
  jacketTint?: string;
}

const RPM_CONFIGS: Record<Exclude<CaseStudyModalData["id"], "stitchery">, RpmAvatarConfig> = {
  // Tailored white shirt + dark blazer/suit strategist
  solitaire: {
    modelUrl: "/models/avatar-pulkit.glb",
    idleUrl: "/models/idle-male-var.glb",
    expressionUrl: "/models/expr-1.glb",
    scale: 0.96,
    signature: "thumbsUp",
    jacketTint: "#EBE8FF",
  },
  // Bearded + glasses specialist wearing dark textured layered jacket & chain
  daydream: {
    modelUrl: "/models/avatar-savant.glb",
    idleUrl: "/models/idle-male-var.glb",
    expressionUrl: "/models/expr-2.glb",
    scale: 0.97,
    signature: "thoughtfulNod",
  },
  // Creator wearing khaki buttoned coat over black top + designer glasses
  techwealth: {
    modelUrl: "/models/avatar-savant-copy.glb",
    idleUrl: "/models/idle-male-var.glb",
    expressionUrl: "/models/talk-male-1.glb",
    scale: 0.95,
    signature: "presenter",
  },
};

const CYCLE_DURATION = 14.0;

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

interface CharacterSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  hoverTriggerCount: number;
  scrollRef: React.MutableRefObject<number>;
}

/** Ready Player Me rigged character with motion-captured multi-gesture blending */
function RpmCharacter({
  config,
  pointerRef,
  hoverTriggerCount,
  scrollRef,
}: CharacterSceneProps & { config: RpmAvatarConfig }) {
  const avatarGltf = useGLTF(config.modelUrl);
  const idleGltf = useGLTF(config.idleUrl);
  const exprGltf = useGLTF(config.expressionUrl);

  const scene = useMemo(() => cloneSkeleton(avatarGltf.scene), [avatarGltf.scene]);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const idleActionRef = useRef<THREE.AnimationAction | null>(null);
  const exprActionRef = useRef<THREE.AnimationAction | null>(null);
  const exprActiveLastFrameRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const lastHoverCountRef = useRef(0);
  const hoverWaveTimerRef = useRef(0);

  // Reusable math scratch objects (zero per-frame allocations)
  const scratchQ = useMemo(() => new THREE.Quaternion(), []);
  const scratchEuler = useMemo(() => new THREE.Euler(), []);
  const scratchFingerQ = useMemo(() => new THREE.Quaternion(), []);

  const rigRefs = useMemo(() => {
    const bones: Record<string, THREE.Object3D> = {};
    const morphMeshes: THREE.Mesh[] = [];
    const clonedMats: THREE.Material[] = [];

    scene.traverse((obj) => {
      if ((obj as THREE.Bone).isBone || obj.type === "Bone") {
        bones[obj.name] = obj;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (mat && config.jacketTint && mat.name === "Wolf3D_Outfit_Top") {
          const cloned = mat.clone();
          cloned.color.set(config.jacketTint);
          cloned.roughness = Math.max(mat.roughness ?? 0.65, 0.58);
          mesh.material = cloned;
          clonedMats.push(cloned);
        }

        if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
          morphMeshes.push(mesh);
        }
      }
    });

    return { bones, morphMeshes, clonedMats };
  }, [scene, config.jacketTint]);

  useEffect(() => {
    const mixer = new THREE.AnimationMixer(scene);
    mixerRef.current = mixer;

    const idleClip = idleGltf.animations?.[0];
    const exprClip = exprGltf.animations?.[0];

    if (idleClip) {
      const idleAction = mixer.clipAction(idleClip);
      idleAction.setEffectiveWeight(1);
      idleAction.play();
      idleActionRef.current = idleAction;
    }

    if (exprClip) {
      const exprAction = mixer.clipAction(exprClip);
      exprAction.setEffectiveWeight(0);
      exprAction.play();
      exprActionRef.current = exprAction;
    }

    startTimeRef.current = null;
    exprActiveLastFrameRef.current = false;

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(scene);
      mixerRef.current = null;
      idleActionRef.current = null;
      exprActionRef.current = null;
      rigRefs.clonedMats.forEach((m) => m.dispose());
    };
  }, [scene, idleGltf, exprGltf, rigRefs]);

  useEffect(() => {
    if (hoverTriggerCount > lastHoverCountRef.current) {
      lastHoverCountRef.current = hoverTriggerCount;
      hoverWaveTimerRef.current = 2.6;
    }
  }, [hoverTriggerCount]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (startTimeRef.current === null) {
      startTimeRef.current = clock.getElapsedTime();
    }
    const elapsed = clock.getElapsedTime() - startTimeRef.current;

    if (hoverWaveTimerRef.current > 0) {
      hoverWaveTimerRef.current = Math.max(0, hoverWaveTimerRef.current - dt);
    }

    const cycle = elapsed % CYCLE_DURATION;
    const isHovering = hoverWaveTimerRef.current > 0;

    // Step 1 (0.0-1.2s): Idle
    // Step 2 (1.2-3.8s): Friendly Greeting Wave
    // Step 3A (3.6-8.0s): Motion-Captured Multi-Gesture Expression Clip
    // Step 3B (7.8-10.8s): Project-Specific Signature Gesture
    // Step 4 (10.8-14.0s): Return smoothly to Idle
    const waveWeight = Math.max(
      smoothStepEnvelope(cycle, 1.1, 1.8, 3.1, 3.85),
      isHovering ? smoothStepEnvelope(2.6 - hoverWaveTimerRef.current, 0, 0.45, 1.95, 2.6) : 0
    );
    const exprWeight = isHovering ? 0 : smoothStepEnvelope(cycle, 3.6, 4.4, 7.2, 8.1);
    const signatureWeight = isHovering ? 0 : smoothStepEnvelope(cycle, 7.8, 8.5, 10.1, 10.9);

    if (idleActionRef.current && exprActionRef.current) {
      if (exprWeight > 0.01 && !exprActiveLastFrameRef.current) {
        exprActionRef.current.reset();
        exprActionRef.current.play();
      }
      exprActiveLastFrameRef.current = exprWeight > 0.01;
      idleActionRef.current.setEffectiveWeight(1 - exprWeight);
      exprActionRef.current.setEffectiveWeight(exprWeight);
    }

    if (mixerRef.current) {
      mixerRef.current.update(dt);
    }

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

    if (rightArm && rightFore) {
      if (waveWeight > 0.001) {
        rightArm.quaternion.slerp(Q_RPM_WAVE_ARM, waveWeight);
        const waveSwing = Math.sin(elapsed * 6.5) * 0.22 * waveWeight;
        scratchEuler.set(0, 0, waveSwing);
        scratchQ.copy(Q_RPM_WAVE_FORE).multiply(scratchFingerQ.setFromEuler(scratchEuler));
        rightFore.quaternion.slerp(scratchQ, waveWeight);

        if (rightHand) {
          scratchEuler.set(0, 0, waveSwing * 0.65);
          scratchQ.setFromEuler(scratchEuler);
          rightHand.quaternion.multiply(scratchFingerQ.identity().slerp(scratchQ, waveWeight));
        }
      } else if (signatureWeight > 0.001) {
        if (config.signature === "thumbsUp") {
          rightArm.quaternion.slerp(Q_RPM_THUMB_ARM, signatureWeight);
          rightFore.quaternion.slerp(Q_RPM_THUMB_FORE, signatureWeight);
          RPM_FINGER_CURL_NAMES.forEach((name) => {
            const finger = bones[name];
            if (finger) {
              scratchEuler.set(0, 0, 1.25);
              scratchQ.setFromEuler(scratchEuler);
              finger.quaternion.slerp(scratchQ, signatureWeight);
            }
          });
        } else if (config.signature === "thoughtfulNod") {
          // Attentive open-palm gesture paired with thoughtful nod below
          rightArm.quaternion.slerp(Q_RPM_PALM_ARM, signatureWeight * 0.85);
          rightFore.quaternion.slerp(Q_RPM_PALM_FORE, signatureWeight * 0.85);
        } else if (config.signature === "presenter") {
          rightArm.quaternion.slerp(Q_RPM_PRES_R_ARM, signatureWeight);
          rightFore.quaternion.slerp(Q_RPM_PRES_R_FORE, signatureWeight);
          if (leftArm && leftFore) {
            leftArm.quaternion.slerp(Q_RPM_PRES_L_ARM, signatureWeight);
            leftFore.quaternion.slerp(Q_RPM_PRES_L_FORE, signatureWeight);
          }
        }
      }
    }

    // Cursor-following Head, Neck & Eye Gaze + Nod
    const px = THREE.MathUtils.clamp(pointerRef.current.x, -1, 1);
    const py = THREE.MathUtils.clamp(pointerRef.current.y, -1, 1);
    const scrollBias = scrollRef.current * 0.08;

    let nodPitch = 0;
    if (signatureWeight > 0.01) {
      nodPitch =
        config.signature === "thoughtfulNod"
          ? Math.sin((cycle - 7.8) * 3.8) * 0.16 * signatureWeight
          : Math.sin((cycle - 7.8) * 2.4) * 0.07 * signatureWeight;
    }

    if (neck) {
      scratchEuler.set(-py * 0.07 + nodPitch * 0.35 + scrollBias, px * 0.12, 0);
      neck.quaternion.multiply(scratchQ.setFromEuler(scratchEuler));
    }

    if (head) {
      scratchEuler.set(-py * 0.11 + nodPitch * 0.65, px * 0.18, 0);
      head.quaternion.multiply(scratchQ.setFromEuler(scratchEuler));
    }

    if (leftEye) {
      scratchEuler.set(-py * 0.12, px * 0.16, 0);
      leftEye.quaternion.multiply(scratchQ.setFromEuler(scratchEuler));
    }
    if (rightEye) {
      scratchEuler.set(-py * 0.12, px * 0.16, 0);
      rightEye.quaternion.multiply(scratchQ.setFromEuler(scratchEuler));
    }

    // Natural Smile & Blink Morph Targets
    const blinkPhase = clock.getElapsedTime() % 4.3;
    const blinkAmount = blinkPhase > 4.14 ? Math.sin(((blinkPhase - 4.14) / 0.16) * Math.PI) : 0;
    const targetSmile = Math.max(
      0.2,
      Math.min(0.68, (waveWeight + exprWeight * 0.6 + signatureWeight) * 0.55 + (isHovering ? 0.45 : 0))
    );

    morphMeshes.forEach((mesh) => {
      const dict = mesh.morphTargetDictionary;
      const infl = mesh.morphTargetInfluences;
      if (!dict || !infl) return;

      ["mouthSmile", "mouthSmileLeft", "mouthSmileRight"].forEach((key) => {
        const idx = dict[key];
        if (idx !== undefined) {
          infl[idx] = THREE.MathUtils.lerp(infl[idx], targetSmile, 0.1);
        }
      });

      if (dict.eyeBlinkLeft !== undefined) infl[dict.eyeBlinkLeft] = blinkAmount;
      if (dict.eyeBlinkRight !== undefined) infl[dict.eyeBlinkRight] = blinkAmount;
    });
  });

  return <primitive object={scene} position={[0, -0.9, 0]} scale={config.scale} />;
}

/**
 * MIT Mixamo Character (Michelle) for Stitchery by Preet.
 * Uses pure custom Three.js skeletal animation (no RPM library clips applied).
 */
function MichelleCharacter({
  pointerRef,
  hoverTriggerCount,
  scrollRef,
}: CharacterSceneProps) {
  const gltf = useGLTF("/models/avatar-michelle.glb");
  const scene = useMemo(() => cloneSkeleton(gltf.scene), [gltf.scene]);

  const startTimeRef = useRef<number | null>(null);
  const lastHoverCountRef = useRef(0);
  const hoverWaveTimerRef = useRef(0);

  const scratchQ = useMemo(() => new THREE.Quaternion(), []);
  const scratchQ2 = useMemo(() => new THREE.Quaternion(), []);
  const scratchEuler = useMemo(() => new THREE.Euler(), []);

  const rigRefs = useMemo(() => {
    const bones: Record<string, THREE.Object3D> = {};
    const baseQuats: Record<string, THREE.Quaternion> = {};
    const clonedMats: THREE.Material[] = [];

    scene.traverse((obj) => {
      if ((obj as THREE.Bone).isBone || obj.type === "Bone") {
        bones[obj.name] = obj;
        baseQuats[obj.name] = obj.quaternion.clone();
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Soften metallic skin/fabric response under studio lights
        const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (mat) {
          const cloned = mat.clone();
          cloned.metalness = 0.08;
          cloned.roughness = 0.72;
          mesh.material = cloned;
          clonedMats.push(cloned);
        }
      }
    });

    return { bones, baseQuats, clonedMats };
  }, [scene]);

  useEffect(() => {
    startTimeRef.current = null;
    return () => {
      rigRefs.clonedMats.forEach((m) => m.dispose());
    };
  }, [rigRefs]);

  useEffect(() => {
    if (hoverTriggerCount > lastHoverCountRef.current) {
      lastHoverCountRef.current = hoverTriggerCount;
      hoverWaveTimerRef.current = 2.6;
    }
  }, [hoverTriggerCount]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (startTimeRef.current === null) {
      startTimeRef.current = clock.getElapsedTime();
    }
    const elapsed = clock.getElapsedTime() - startTimeRef.current;

    if (hoverWaveTimerRef.current > 0) {
      hoverWaveTimerRef.current = Math.max(0, hoverWaveTimerRef.current - dt);
    }

    const cycle = elapsed % CYCLE_DURATION;
    const isHovering = hoverWaveTimerRef.current > 0;

    // 4-Step Choreography:
    // 0.0-1.2s: Step 1 Idle (breathing + natural weight shift)
    // 1.2-3.8s: Step 2 Friendly Greeting Wave
    // 3.8-7.4s: Step 3A Conversational Two-Hand Storytelling Motion
    // 7.4-10.6s: Step 3B Elegant Open-Palm Welcome + Nod
    // 10.6-14.0s: Step 4 Smooth Return to Idle
    const waveWeight = Math.max(
      smoothStepEnvelope(cycle, 1.1, 1.8, 3.1, 3.85),
      isHovering ? smoothStepEnvelope(2.6 - hoverWaveTimerRef.current, 0, 0.45, 1.95, 2.6) : 0
    );
    const presentWeight = isHovering ? 0 : smoothStepEnvelope(cycle, 3.7, 4.4, 6.9, 7.6);
    const palmWeight = isHovering ? 0 : smoothStepEnvelope(cycle, 7.4, 8.1, 9.9, 10.7);

    const { bones, baseQuats } = rigRefs;
    const rArm = bones["mixamorig:RightArm"];
    const rFore = bones["mixamorig:RightForeArm"];
    const rHand = bones["mixamorig:RightHand"];
    const lArm = bones["mixamorig:LeftArm"];
    const lFore = bones["mixamorig:LeftForeArm"];
    const lHand = bones["mixamorig:LeftHand"];
    const spine = bones["mixamorig:Spine"];
    const spine1 = bones["mixamorig:Spine1"];
    const spine2 = bones["mixamorig:Spine2"];
    const neck = bones["mixamorig:Neck"];
    const head = bones["mixamorig:Head"];
    const hips = bones["mixamorig:Hips"];

    // 1. Natural breathing, weight shift & relaxed upper-body sway
    const breath = Math.sin(elapsed * 2.1) * 0.024;
    const weightShift = Math.sin(elapsed * 0.95) * 0.025;

    if (hips && baseQuats["mixamorig:Hips"]) {
      hips.quaternion.copy(baseQuats["mixamorig:Hips"]);
      hips.quaternion.multiply(scratchQ.setFromEuler(scratchEuler.set(0, weightShift * 1.4, weightShift * 0.45)));
    }
    if (spine && baseQuats["mixamorig:Spine"]) {
      spine.quaternion.copy(baseQuats["mixamorig:Spine"]);
      spine.quaternion.multiply(scratchQ.setFromEuler(scratchEuler.set(breath * 0.4, -weightShift * 0.6, 0)));
    }
    if (spine1 && baseQuats["mixamorig:Spine1"]) {
      spine1.quaternion.copy(baseQuats["mixamorig:Spine1"]);
      spine1.quaternion.multiply(scratchQ.setFromEuler(scratchEuler.set(breath, Math.sin(elapsed * 1.3) * 0.03 * presentWeight, 0)));
    }
    if (spine2 && baseQuats["mixamorig:Spine2"]) {
      spine2.quaternion.copy(baseQuats["mixamorig:Spine2"]);
      spine2.quaternion.multiply(scratchQ.setFromEuler(scratchEuler.set(breath * 0.8, 0, 0)));
    }

    // 2. Start arms from relaxed human standing idle (never T-pose)
    if (rArm && rFore && lArm && lFore) {
      const idleSwing = Math.sin(elapsed * 1.5) * 0.035;
      rArm.quaternion.copy(Q_MICHELLE_IDLE_R_ARM).multiply(
        scratchQ.setFromEuler(scratchEuler.set(idleSwing, 0, 0))
      );
      rFore.quaternion.copy(Q_MICHELLE_IDLE_R_FORE);

      lArm.quaternion.copy(Q_MICHELLE_IDLE_L_ARM).multiply(
        scratchQ.setFromEuler(scratchEuler.set(-idleSwing, 0, 0))
      );
      lFore.quaternion.copy(Q_MICHELLE_IDLE_L_FORE);

      // Blend Step 2: Friendly Wave
      if (waveWeight > 0.001) {
        rArm.quaternion.slerp(Q_MICHELLE_WAVE_R_ARM, waveWeight);
        const waveSwing = Math.sin(elapsed * 6.4) * 0.24 * waveWeight;
        scratchQ.copy(Q_MICHELLE_WAVE_R_FORE).multiply(
          scratchQ2.setFromEuler(scratchEuler.set(0, 0, waveSwing))
        );
        rFore.quaternion.slerp(scratchQ, waveWeight);
        if (rHand && baseQuats["mixamorig:RightHand"]) {
          rHand.quaternion.copy(baseQuats["mixamorig:RightHand"]).multiply(
            scratchQ.setFromEuler(scratchEuler.set(0, 0, waveSwing * 0.5))
          );
        }
      }

      // Blend Step 3A: Expressive Conversational Presenting
      if (presentWeight > 0.001) {
        const talkBeat = Math.sin(elapsed * 3.6);
        const talkBeatAlt = Math.cos(elapsed * 2.9);

        rArm.quaternion.slerp(Q_MICHELLE_PRES_R_ARM, presentWeight);
        scratchQ.copy(Q_MICHELLE_PRES_R_FORE).multiply(
          scratchQ2.setFromEuler(scratchEuler.set(talkBeat * 0.14, 0, talkBeatAlt * 0.1))
        );
        rFore.quaternion.slerp(scratchQ, presentWeight);

        lArm.quaternion.slerp(Q_MICHELLE_PRES_L_ARM, presentWeight);
        scratchQ.copy(Q_MICHELLE_PRES_L_FORE).multiply(
          scratchQ2.setFromEuler(scratchEuler.set(-talkBeat * 0.12, 0, -talkBeatAlt * 0.08))
        );
        lFore.quaternion.slerp(scratchQ, presentWeight);
      }

      // Blend Step 3B: Elegant Open-Palm Welcome
      if (palmWeight > 0.001) {
        rArm.quaternion.slerp(Q_MICHELLE_PALM_R_ARM, palmWeight);
        rFore.quaternion.slerp(Q_MICHELLE_PALM_R_FORE, palmWeight);
        lArm.quaternion.slerp(Q_MICHELLE_PALM_L_ARM, palmWeight);
        lFore.quaternion.slerp(Q_MICHELLE_PALM_L_FORE, palmWeight);

        if (rHand && baseQuats["mixamorig:RightHand"]) {
          scratchQ.copy(baseQuats["mixamorig:RightHand"]).multiply(
            scratchQ2.setFromEuler(scratchEuler.set(0.15, -0.35, -0.15))
          );
          rHand.quaternion.slerp(scratchQ, palmWeight);
        }
        if (lHand && baseQuats["mixamorig:LeftHand"]) {
          scratchQ.copy(baseQuats["mixamorig:LeftHand"]).multiply(
            scratchQ2.setFromEuler(scratchEuler.set(0.12, 0.25, 0.12))
          );
          lHand.quaternion.slerp(scratchQ, palmWeight * 0.8);
        }
      }
    }

    // 3. Cursor-tracking Head & Neck + Welcome Nod
    const px = THREE.MathUtils.clamp(pointerRef.current.x, -1, 1);
    const py = THREE.MathUtils.clamp(pointerRef.current.y, -1, 1);
    const scrollBias = scrollRef.current * 0.08;
    const welcomeNod = palmWeight > 0.01 ? Math.sin((cycle - 7.4) * 3.0) * 0.11 * palmWeight : 0;
    const idleGlance = Math.sin(elapsed * 0.8) * 0.04;

    if (neck && baseQuats["mixamorig:Neck"]) {
      neck.quaternion.copy(baseQuats["mixamorig:Neck"]).multiply(
        scratchQ.setFromEuler(scratchEuler.set(-py * 0.08 + welcomeNod * 0.4 + scrollBias, px * 0.14 + idleGlance, 0))
      );
    }
    if (head && baseQuats["mixamorig:Head"]) {
      head.quaternion.copy(baseQuats["mixamorig:Head"]).multiply(
        scratchQ.setFromEuler(scratchEuler.set(-py * 0.12 + welcomeNod * 0.6, px * 0.2 + idleGlance, Math.sin(elapsed * 1.1) * 0.03))
      );
    }
  });

  return <primitive object={scene} position={[0, -0.9, 0]} scale={1.06} />;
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
            camera={{ position: [0, 0.12, 3.55], fov: 38 }}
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
              target={[0, 0, 0]}
              minPolarAngle={Math.PI / 2.6}
              maxPolarAngle={Math.PI / 1.9}
            />

            <Suspense fallback={null}>
              {projectId === "stitchery" ? (
                <MichelleCharacter
                  key="stitchery"
                  pointerRef={pointerRef}
                  hoverTriggerCount={hoverTriggerCount}
                  scrollRef={scrollRef}
                />
              ) : (
                <RpmCharacter
                  key={projectId}
                  config={RPM_CONFIGS[projectId]}
                  pointerRef={pointerRef}
                  hoverTriggerCount={hoverTriggerCount}
                  scrollRef={scrollRef}
                />
              )}
            </Suspense>

            <ContactShadows
              position={[0, -0.9, 0]}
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
