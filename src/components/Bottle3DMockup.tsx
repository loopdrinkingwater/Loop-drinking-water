import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';

export type LabelThemeKey = 'white' | 'aqua' | 'navy' | 'charcoal';
export type CapColorKey = 'navy' | 'cyan' | 'white' | 'black';
export type WrapFitMode = 'front' | 'full';

export interface Bottle3DMockupProps {
  brandName: string;
  eventType: string;
  bottleSize: string;
  logoFile: File | null;
  designFile: File | null;
  labelTheme: LabelThemeKey;
  capColor: CapColorKey;
  wrapFitMode: WrapFitMode;
  artworkScale: number;
}

const LABEL_THEMES: Record<
  LabelThemeKey,
  { bg: string; accent: string; text: string; muted: string; border: string }
> = {
  white: {
    bg: '#ffffff',
    accent: '#16A6D8',
    text: '#073B73',
    muted: '#475569',
    border: '#bae6fd',
  },
  aqua: {
    bg: '#e6f8fd',
    accent: '#073B73',
    text: '#073B73',
    muted: '#334155',
    border: '#7dd3fc',
  },
  navy: {
    bg: '#073B73',
    accent: '#5ce1ff',
    text: '#ffffff',
    muted: '#cbd5e1',
    border: '#16A6D8',
  },
  charcoal: {
    bg: '#0f172a',
    accent: '#38bdf8',
    text: '#f8fafc',
    muted: '#94a3b8',
    border: '#334155',
  },
};

const CAP_HEX: Record<CapColorKey, number> = {
  navy: 0x073b73,
  cyan: 0x16a6d8,
  white: 0xf1f5f9,
  black: 0x1e293b,
};

function getBottleScaleForSize(sizeLabel: string): [number, number, number] {
  const s = sizeLabel.toLowerCase().replace(/\s+/g, '');
  if (s.includes('250')) return [0.9, 0.8, 0.9];
  if (s.includes('330') || s.includes('350')) return [0.94, 0.88, 0.94];
  if (s.includes('1.5') || s.includes('1500')) return [1.14, 1.24, 1.14];
  if (s.includes('2l') || s.includes('2000')) return [1.2, 1.32, 1.2];
  if (s.includes('1l') || s.includes('1000')) return [1.08, 1.16, 1.08];
  return [1, 1, 1];
}

function isPreviewableImageFile(file: File | null): boolean {
  if (!file) return false;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return ['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext);
}

function loadFileAsImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image file'));
    };
    img.src = objectUrl;
  });
}

function sampleOpaqueBackgroundColor(img: HTMLImageElement): string | null {
  try {
    const probe = document.createElement('canvas');
    probe.width = 16;
    probe.height = 16;
    const ctx = probe.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, 16, 16);
    const corners = [
      ctx.getImageData(0, 0, 1, 1).data,
      ctx.getImageData(15, 0, 1, 1).data,
      ctx.getImageData(0, 15, 1, 1).data,
      ctx.getImageData(15, 15, 1, 1).data,
    ];
    // Only adopt sampled color if corners are opaque (not a transparent PNG logo)
    if (corners.some((c) => c[3] < 245)) return null;
    const r = Math.round((corners[0][0] + corners[1][0] + corners[2][0] + corners[3][0]) / 4);
    const g = Math.round((corners[0][1] + corners[1][1] + corners[2][1] + corners[3][1]) / 4);
    const b = Math.round((corners[0][2] + corners[1][2] + corners[2][2] + corners[3][2]) / 4);
    return `rgb(${r}, ${g}, ${b})`;
  } catch {
    return null;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(7, 59, 115, 0.42)');
    grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.16)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return startY;

  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const testLine = `${currentLine} ${words[i]}`;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length === maxLines - 1) {
        currentLine = [currentLine, ...words.slice(i + 1)].join(' ');
        break;
      }
    }
  }
  lines.push(currentLine);

  const visibleLines = lines.slice(0, maxLines);
  visibleLines.forEach((line, idx) => {
    let output = line;
    while (ctx.measureText(output).width > maxWidth && output.length > 4) {
      output = `${output.slice(0, -2)}…`;
    }
    ctx.fillText(output, centerX, startY + idx * lineHeight);
  });

  return startY + visibleLines.length * lineHeight;
}

function renderLabelCanvas(
  canvas: HTMLCanvasElement,
  params: {
    brandName: string;
    eventType: string;
    bottleSize: string;
    labelTheme: LabelThemeKey;
    logoImg: HTMLImageElement | null;
    designImg: HTMLImageElement | null;
    wrapFitMode: WrapFitMode;
    artworkScale: number;
  }
) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Enable maximum canvas resampling crispness
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const uiScale = W / 2048; // 2.0 at 4096x1536, 1.0 at 2048x768
  const theme = LABEL_THEMES[params.labelTheme];
  ctx.clearRect(0, 0, W, H);

  // Full label design artwork mode
  if (params.designImg) {
    const sampledBg = sampleOpaqueBackgroundColor(params.designImg);
    ctx.fillStyle = sampledBg || theme.bg;
    ctx.fillRect(0, 0, W, H);

    const imgW = params.designImg.naturalWidth || 1024;
    const imgH = params.designImg.naturalHeight || 512;

    if (params.wrapFitMode === 'full') {
      // Stretch/cover full 360° wrap cylinder
      const scale = Math.max(W / imgW, H / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      ctx.drawImage(params.designImg, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
    } else {
      // Exact aspect-ratio contain on the front viewing arc (no distortion, no crop)
      const maxFrontW = W * 0.44 * params.artworkScale;
      const maxFrontH = H * 0.94 * params.artworkScale;
      const fitScale = Math.min(maxFrontW / imgW, maxFrontH / imgH);
      const drawW = imgW * fitScale;
      const drawH = imgH * fitScale;
      ctx.drawImage(
        params.designImg,
        W * 0.5 - drawW / 2,
        (H - drawH) / 2,
        drawW,
        drawH
      );
    }
    return;
  }

  // Base label background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Top & bottom trim bands
  ctx.fillStyle = theme.accent;
  ctx.fillRect(0, 0, W, 24 * uiScale);
  ctx.fillRect(0, H - 24 * uiScale, W, 24 * uiScale);

  ctx.fillStyle = theme.border;
  ctx.fillRect(0, 24 * uiScale, W, 4 * uiScale);
  ctx.fillRect(0, H - 28 * uiScale, W, 4 * uiScale);

  const frontX = W * 0.5;

  // Vertical panel dividers
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2 * uiScale;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(W * 0.23, 56 * uiScale);
  ctx.lineTo(W * 0.23, H - 56 * uiScale);
  ctx.moveTo(W * 0.77, 56 * uiScale);
  ctx.lineTo(W * 0.77, H - 56 * uiScale);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // FRONT PANEL
  const displayBrand = params.brandName.trim() || 'YOUR BRAND NAME';
  const displayEvent = params.eventType.trim() || 'Custom Edition';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (params.logoImg) {
    const imgW = params.logoImg.naturalWidth || 400;
    const imgH = params.logoImg.naturalHeight || 400;
    const maxLogoW = 680 * uiScale * params.artworkScale;
    const maxLogoH = 380 * uiScale * params.artworkScale;
    const fitScale = Math.min(maxLogoW / imgW, maxLogoH / imgH);
    const dw = imgW * fitScale;
    const dh = imgH * fitScale;

    // If the user hasn't typed a custom brand name yet, let their uploaded logo shine larger in center
    const hasCustomBrandText = Boolean(params.brandName.trim());
    const logoCenterY = hasCustomBrandText ? 82 * uiScale + maxLogoH * 0.5 : H * 0.45;

    ctx.drawImage(params.logoImg, frontX - dw / 2, logoCenterY - dh / 2, dw, dh);

    if (hasCustomBrandText) {
      ctx.fillStyle = theme.text;
      ctx.font = `700 ${Math.round(42 * uiScale)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      const nextY = wrapCenteredText(
        ctx,
        displayBrand,
        frontX,
        Math.min(logoCenterY + dh / 2 + 46 * uiScale, H - 180 * uiScale),
        700 * uiScale,
        48 * uiScale,
        2
      );

      ctx.fillStyle = theme.muted;
      ctx.font = `600 ${Math.round(22 * uiScale)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillText(displayEvent.toUpperCase(), frontX, Math.min(nextY + 14 * uiScale, H - 135 * uiScale));
    }
  } else {
    // Clean geometric water drop emblem when no logo uploaded yet
    ctx.save();
    ctx.translate(frontX, 165 * uiScale);
    ctx.scale(uiScale, uiScale);
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.bezierCurveTo(36, -6, 44, 24, 0, 52);
    ctx.bezierCurveTo(-44, 24, -36, -6, 0, -52);
    ctx.closePath();
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = theme.text;
    ctx.font = `800 ${Math.round(54 * uiScale)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    const nextY = wrapCenteredText(
      ctx,
      displayBrand,
      frontX,
      295 * uiScale,
      700 * uiScale,
      64 * uiScale,
      2
    );

    ctx.fillStyle = theme.muted;
    ctx.font = `600 ${Math.round(26 * uiScale)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText(displayEvent.toUpperCase(), frontX, Math.min(nextY + 26 * uiScale, H - 150 * uiScale));
  }

  // Front Bottom Pill
  const pillW = 440 * uiScale;
  const pillH = 52 * uiScale;
  drawRoundedRect(ctx, frontX - pillW / 2, H - 110 * uiScale, pillW, pillH, 26 * uiScale);
  ctx.fillStyle = theme.accent;
  ctx.fill();

  ctx.fillStyle =
    params.labelTheme === 'navy' || params.labelTheme === 'charcoal' ? '#073B73' : '#ffffff';
  ctx.font = `700 ${Math.round(24 * uiScale)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.fillText(`PURE DRINKING WATER · ${params.bottleSize.toUpperCase()}`, frontX, H - 84 * uiScale);

  // LEFT & RIGHT / BACK PANELS
  const drawBackSection = (cx: number, align: CanvasTextAlign) => {
    ctx.textAlign = align;
    ctx.fillStyle = theme.accent;
    ctx.font = `700 ${Math.round(22 * uiScale)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText('CUSTOM PRIVATE LABEL', cx, 130 * uiScale);

    ctx.fillStyle = theme.text;
    ctx.font = `700 ${Math.round(30 * uiScale)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText('LOOP Drinking Water', cx, 185 * uiScale);

    ctx.fillStyle = theme.muted;
    ctx.font = `500 ${Math.round(22 * uiScale)}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText(`Net Volume: ${params.bottleSize}`, cx, 240 * uiScale);
    ctx.fillText('RO + UV + Ozonated', cx, 278 * uiScale);
    ctx.fillText('Bottled & Sealed in Bangladesh', cx, 316 * uiScale);
    ctx.fillText('Store in a cool, dry place', cx, 354 * uiScale);

    const barStartX = align === 'left' ? cx : cx - 220 * uiScale;
    const barY = 435 * uiScale;
    ctx.fillStyle = theme.text;
    const widths = [6, 3, 9, 4, 3, 8, 5, 3, 7, 4, 10, 3, 6, 4, 8, 3, 5, 7];
    let bx = barStartX;
    widths.forEach((bw, idx) => {
      ctx.fillRect(bx, barY, bw * uiScale, 95 * uiScale);
      bx += (bw + (idx % 2 === 0 ? 5 : 8)) * uiScale;
    });
    ctx.font = `600 ${Math.round(18 * uiScale)}px monospace`;
    ctx.fillText(
      'LOOP-CUSTOM-EDITION',
      align === 'left' ? barStartX : cx,
      barY + 122 * uiScale
    );
  };

  drawBackSection(W * 0.055, 'left');
  drawBackSection(W * 0.945, 'right');
}

export const Bottle3DMockup: React.FC<Bottle3DMockupProps> = ({
  brandName,
  eventType,
  bottleSize,
  logoFile,
  designFile,
  labelTheme,
  capColor,
  wrapFitMode,
  artworkScale,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);
  const autoSpinRef = useRef<boolean>(true);
  const resetViewRef = useRef<(() => void) | null>(null);
  const kickRenderRef = useRef<(() => void) | null>(null);
  const targetScaleRef = useRef<[number, number, number]>(getBottleScaleForSize(bottleSize));
  const capColorRef = useRef<number>(CAP_HEX[capColor]);
  const updateTextureRef = useRef<(() => void) | null>(null);

  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [designImg, setDesignImg] = useState<HTMLImageElement | null>(null);

  const labelCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const nonPreviewableHint =
    (designFile && !isPreviewableImageFile(designFile)) ||
    (!designFile && logoFile && !isPreviewableImageFile(logoFile))
      ? 'Vector/PDF file attached for print production. Upload a PNG, JPG, or SVG to preview it wrapped on the 3D bottle.'
      : null;

  useEffect(() => {
    let active = true;
    if (logoFile && isPreviewableImageFile(logoFile)) {
      loadFileAsImage(logoFile)
        .then((img) => {
          if (active) setLogoImg(img);
        })
        .catch(() => {
          if (active) setLogoImg(null);
        });
    } else {
      setLogoImg(null);
    }
    return () => {
      active = false;
    };
  }, [logoFile]);

  useEffect(() => {
    let active = true;
    if (designFile && isPreviewableImageFile(designFile)) {
      loadFileAsImage(designFile)
        .then((img) => {
          if (active) setDesignImg(img);
        })
        .catch(() => {
          if (active) setDesignImg(null);
        });
    } else {
      setDesignImg(null);
    }
    return () => {
      active = false;
    };
  }, [designFile]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
    kickRenderRef.current?.();
  }, [autoSpin]);

  useEffect(() => {
    targetScaleRef.current = getBottleScaleForSize(bottleSize);
    kickRenderRef.current?.();
  }, [bottleSize]);

  useEffect(() => {
    capColorRef.current = CAP_HEX[capColor];
    kickRenderRef.current?.();
  }, [capColor]);

  // Redraw crisp procedural label texture when any customization prop changes
  useEffect(() => {
    if (!labelCanvasRef.current) return;
    renderLabelCanvas(labelCanvasRef.current, {
      brandName,
      eventType,
      bottleSize,
      labelTheme,
      logoImg,
      designImg,
      wrapFitMode,
      artworkScale,
    });
    updateTextureRef.current?.();
  }, [
    brandName,
    eventType,
    bottleSize,
    labelTheme,
    logoImg,
    designImg,
    wrapFitMode,
    artworkScale,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 360);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    const defaultCamPos = new THREE.Vector3(0, 1.48, 3.65);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.24, 0);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.1;
    controls.maxDistance = 5.6;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.64;
    controls.autoRotate = !isSoftwareGl && autoSpinRef.current;
    controls.autoRotateSpeed = 1.45;
    controls.update();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xe0f7ff, 0x94a3b8, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.45);
    keyLight.position.set(3.2, 4.8, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdff7fc, 0.9);
    fillLight.position.set(-3.4, 2.5, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.1);
    rimLight.position.set(0.4, 3.5, -4.0);
    scene.add(rimLight);

    // Contact shadow plane on floor (y = 0)
    const shadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.002;
    scene.add(shadowMesh);

    const bottleGroup = new THREE.Group();
    scene.add(bottleGroup);

    // 1. Outer PET Bottle Shell
    const bottleProfile = [
      new THREE.Vector2(0.001, 0.02),
      new THREE.Vector2(0.24, 0.005),
      new THREE.Vector2(0.35, 0.045),
      new THREE.Vector2(0.37, 0.14),
      new THREE.Vector2(0.365, 0.42),
      new THREE.Vector2(0.362, 1.42),
      new THREE.Vector2(0.368, 1.52),
      new THREE.Vector2(0.34, 1.66),
      new THREE.Vector2(0.24, 1.88),
      new THREE.Vector2(0.165, 2.02),
      new THREE.Vector2(0.15, 2.1),
      new THREE.Vector2(0.15, 2.22),
      new THREE.Vector2(0.17, 2.25),
    ];
    const shellGeo = new THREE.LatheGeometry(bottleProfile, 56);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1faff,
      metalness: 0.0,
      roughness: 0.07,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.49,
      transmission: isSoftwareGl ? 0 : 0.9,
      thickness: 0.35,
      attenuationColor: new THREE.Color(0xdcf5ff),
      attenuationDistance: 2.5,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 1.0,
      depthWrite: false,
      envMapIntensity: 1.15,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    shellMesh.renderOrder = 3;
    bottleGroup.add(shellMesh);

    // 2. Inner Purified Water Volume
    const waterProfile = [
      new THREE.Vector2(0.001, 0.045),
      new THREE.Vector2(0.32, 0.055),
      new THREE.Vector2(0.34, 0.16),
      new THREE.Vector2(0.338, 1.46),
      new THREE.Vector2(0.315, 1.65),
      new THREE.Vector2(0.23, 1.84),
      new THREE.Vector2(0.001, 1.845),
    ];
    const waterGeo = new THREE.LatheGeometry(waterProfile, 48);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0xe3f7ff,
      metalness: 0,
      roughness: 0.04,
      ior: 1.333,
      transmission: isSoftwareGl ? 0 : 0.84,
      thickness: 0.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 0.88,
      depthWrite: false,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.renderOrder = 1;
    bottleGroup.add(waterMesh);

    // 3. Water Meniscus Rim Ring
    const meniscusGeo = new THREE.RingGeometry(0.18, 0.232, 48);
    const meniscusMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.rotation.x = -Math.PI / 2;
    meniscusMesh.position.y = 1.843;
    meniscusMesh.renderOrder = 2;
    bottleGroup.add(meniscusMesh);

    // 4. Moulded Grip Rings
    const ribGeo = new THREE.TorusGeometry(0.366, 0.011, 10, 48);
    const ribMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8f7ff,
      roughness: 0.14,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const lowerRib = new THREE.Mesh(ribGeo, ribMat);
    lowerRib.rotation.x = Math.PI / 2;
    lowerRib.position.y = 0.44;
    lowerRib.renderOrder = 3;
    bottleGroup.add(lowerRib);

    const upperRib = new THREE.Mesh(ribGeo, ribMat);
    upperRib.rotation.x = Math.PI / 2;
    upperRib.position.y = 1.46;
    upperRib.renderOrder = 3;
    bottleGroup.add(upperRib);

    // 5. High-Resolution Wrap-Around Custom Label Sleeve (4K when supported, 2K on constrained GPUs)
    const supports4k = renderer.capabilities.maxTextureSize >= 4096;
    const isLowMemMobile = /Android|iPhone|iPad/i.test(navigator.userAgent) && window.devicePixelRatio < 2;
    const use4k = supports4k && !isLowMemMobile;

    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = use4k ? 4096 : 2048;
    labelCanvas.height = use4k ? 1536 : 768;
    labelCanvasRef.current = labelCanvas;
    renderLabelCanvas(labelCanvas, {
      brandName,
      eventType,
      bottleSize,
      labelTheme,
      logoImg,
      designImg,
      wrapFitMode,
      artworkScale,
    });

    const labelTexture = new THREE.CanvasTexture(labelCanvas);
    labelTexture.colorSpace = THREE.SRGBColorSpace;
    labelTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    labelTexture.minFilter = THREE.LinearMipmapLinearFilter;
    labelTexture.magFilter = THREE.LinearFilter;
    labelTexture.wrapS = THREE.ClampToEdgeWrapping;
    labelTexture.wrapT = THREE.ClampToEdgeWrapping;
    labelTexture.needsUpdate = true;

    const labelGeo = new THREE.CylinderGeometry(
      0.368,
      0.366,
      0.88,
      72,
      1,
      true,
      Math.PI,
      Math.PI * 2
    );
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTexture,
      roughness: 0.42,
      metalness: 0.02,
      envMapIntensity: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = 0.95;
    labelMesh.renderOrder = 4;
    bottleGroup.add(labelMesh);

    // 6. Tamper-Evident Neck Collar Ring
    const neckRingGeo = new THREE.CylinderGeometry(0.184, 0.184, 0.042, 40);
    const capMaterial = new THREE.MeshStandardMaterial({
      color: capColorRef.current,
      roughness: 0.32,
      metalness: 0.06,
    });
    const neckRingMesh = new THREE.Mesh(neckRingGeo, capMaterial);
    neckRingMesh.position.y = 2.13;
    bottleGroup.add(neckRingMesh);

    // 7. Ribbed Bottle Screw Cap
    const capGroup = new THREE.Group();
    capGroup.position.y = 2.245;
    bottleGroup.add(capGroup);

    const capBodyGeo = new THREE.CylinderGeometry(0.182, 0.186, 0.17, 40);
    const capBodyMesh = new THREE.Mesh(capBodyGeo, capMaterial);
    capGroup.add(capBodyMesh);

    const capTopGeo = new THREE.CylinderGeometry(0.165, 0.182, 0.025, 40);
    const capTopMesh = new THREE.Mesh(capTopGeo, capMaterial);
    capTopMesh.position.y = 0.097;
    capGroup.add(capTopMesh);

    const ribCount = 32;
    const capGripGeo = new THREE.BoxGeometry(0.011, 0.145, 0.012);
    const capGripInstanced = new THREE.InstancedMesh(capGripGeo, capMaterial, ribCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ribCount; i += 1) {
      const angle = (i / ribCount) * Math.PI * 2;
      dummy.position.set(Math.sin(angle) * 0.185, 0, Math.cos(angle) * 0.185);
      dummy.rotation.set(0, angle, 0);
      dummy.updateMatrix();
      capGripInstanced.setMatrixAt(i, dummy.matrix);
    }
    capGripInstanced.instanceMatrix.needsUpdate = true;
    capGripInstanced.computeBoundingSphere();
    capGroup.add(capGripInstanced);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let cameraResetting = false;
    const clock = new THREE.Clock();
    const targetResetTarget = new THREE.Vector3(0, 1.24, 0);

    const updateDynamicProps = (dt: number) => {
      const [tx, ty, tz] = targetScaleRef.current;
      const lambda = isSoftwareGl ? 30 : 8;
      bottleGroup.scale.x = THREE.MathUtils.damp(bottleGroup.scale.x, tx, lambda, dt);
      bottleGroup.scale.y = THREE.MathUtils.damp(bottleGroup.scale.y, ty, lambda, dt);
      bottleGroup.scale.z = THREE.MathUtils.damp(bottleGroup.scale.z, tz, lambda, dt);

      // Compensate labelMesh Y scale so artwork keeps an exact 1:1 aspect ratio across all bottle sizes
      if (bottleGroup.scale.y > 0.01) {
        labelMesh.scale.y = bottleGroup.scale.x / bottleGroup.scale.y;
      }

      if (capMaterial.color.getHex() !== capColorRef.current) {
        capMaterial.color.setHex(capColorRef.current);
      }

      if (cameraResetting) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, defaultCamPos.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, defaultCamPos.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, defaultCamPos.z, 7, dt);
        controls.target.lerp(targetResetTarget, 1 - Math.exp(-7 * dt));
        if (camera.position.distanceTo(defaultCamPos) < 0.015) {
          camera.position.copy(defaultCamPos);
          controls.target.copy(targetResetTarget);
          cameraResetting = false;
        }
      }
    };

    const needsMoreFrames = () => {
      const [tx, ty, tz] = targetScaleRef.current;
      const scaleSettled =
        Math.abs(bottleGroup.scale.x - tx) < 0.002 &&
        Math.abs(bottleGroup.scale.y - ty) < 0.002 &&
        Math.abs(bottleGroup.scale.z - tz) < 0.002;
      return (!isSoftwareGl && autoSpinRef.current) || cameraResetting || !scaleSettled;
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(clock.getDelta(), 0.05);
        controls.autoRotate = !isSoftwareGl && autoSpinRef.current && !cameraResetting;
        updateDynamicProps(dt);
        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || needsMoreFrames()) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    updateTextureRef.current = () => {
      labelTexture.needsUpdate = true;
      requestRender();
    };
    kickRenderRef.current = requestRender;

    resetViewRef.current = () => {
      if (isSoftwareGl) {
        camera.position.copy(defaultCamPos);
        controls.target.copy(targetResetTarget);
        controls.update();
      } else {
        cameraResetting = true;
      }
      requestRender();
    };

    controls.addEventListener('start', () => {
      cameraResetting = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const nextW = Math.max(entry.contentRect.width, 200);
      const nextH = Math.max(entry.contentRect.height, 240);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    const syncInterval = window.setInterval(() => {
      if (disposed) return;
      const [tx, ty, tz] = targetScaleRef.current;
      const scaleChanged =
        Math.abs(bottleGroup.scale.x - tx) > 0.002 ||
        Math.abs(bottleGroup.scale.y - ty) > 0.002 ||
        Math.abs(bottleGroup.scale.z - tz) > 0.002;
      const capChanged = capMaterial.color.getHex() !== capColorRef.current;
      if (scaleChanged || capChanged || (!isSoftwareGl && autoSpinRef.current)) {
        requestRender();
      }
    }, 120);

    return () => {
      disposed = true;
      window.clearInterval(syncInterval);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      meniscusGeo.dispose();
      meniscusMat.dispose();
      ribGeo.dispose();
      ribMat.dispose();
      labelGeo.dispose();
      labelMat.dispose();
      labelTexture.dispose();
      neckRingGeo.dispose();
      capBodyGeo.dispose();
      capTopGeo.dispose();
      capGripGeo.dispose();
      capMaterial.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  return (
    <div
      className={
        expanded
          ? 'fixed inset-0 z-50 bg-slate-900/75 p-4 sm:p-8 flex items-center justify-center'
          : 'space-y-3'
      }
      onClick={expanded ? () => setExpanded(false) : undefined}
    >
      <div
        onClick={expanded ? (e) => e.stopPropagation() : undefined}
        className={`rounded-lg border border-slate-200 bg-gradient-to-b from-[#e8f8fd] via-[#f6fcfe] to-white overflow-hidden flex flex-col ${
          expanded ? 'w-full max-w-4xl h-[86vh] shadow-2xl' : 'w-full'
        }`}
      >
        <div className="px-3 py-2.5 border-b border-slate-200/70 flex items-center justify-between gap-2 bg-white/90 shrink-0">
          <span className="text-xs font-semibold text-[#073B73]">
            360° Interactive 3D Bottle
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#073B73] bg-[#DFF7FC]/80 hover:bg-[#DFF7FC] rounded cursor-pointer"
              title={autoSpin ? 'Pause 360° rotation' : 'Play 360° rotation'}
            >
              {autoSpin ? (
                <>
                  <Pause className="w-3 h-3" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  360° Spin
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => resetViewRef.current?.()}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:text-[#073B73] bg-slate-100 hover:bg-slate-200/70 rounded cursor-pointer"
              title="Reset front view"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:text-[#073B73] bg-slate-100 hover:bg-slate-200/70 rounded cursor-pointer"
              title={expanded ? 'Exit large view' : 'Expand 3D preview'}
            >
              {expanded ? (
                <>
                  <Minimize2 className="w-3 h-3" />
                  Close
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" />
                  Expand
                </>
              )}
            </button>
          </div>
        </div>

        {webglError ? (
          <div
            className={`w-full flex flex-col items-center justify-center p-6 text-center ${
              expanded ? 'flex-1' : 'h-[380px] sm:h-[430px] lg:h-[460px]'
            }`}
          >
            <p className="text-xs font-semibold text-[#073B73]">
              {brandName.trim() || 'Your Brand Name'} · {bottleSize}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              3D WebGL preview is unavailable on this browser. Your custom label submission still works normally.
            </p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className={`w-full cursor-grab active:cursor-grabbing select-none ${
              expanded ? 'flex-1 min-h-0' : 'h-[380px] sm:h-[430px] lg:h-[460px]'
            }`}
            aria-label="Interactive 360-degree 3D custom water bottle preview"
          />
        )}

        <div className="px-3 py-2 border-t border-slate-200/70 bg-white/90 text-center shrink-0">
          <p className="text-[11px] text-slate-500">
            Drag to rotate 360° · Scroll or pinch to zoom · {bottleSize} format
          </p>
          {nonPreviewableHint && (
            <p className="text-[11px] font-medium text-amber-700 mt-1">
              {nonPreviewableHint}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
