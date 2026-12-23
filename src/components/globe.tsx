"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { AGUA, INDICE_AFRICA, TERRA, type Poligono } from "@/lib/world-map";
import { cidades, LOBITO } from "@/lib/data";

const R = 1;
const DEG = Math.PI / 180;

// Cidades cuja ligação é animada (pulso de luz + rasto progressivo).
const VOOS_ATIVOS = ["Luanda", "Huambo", "Namibe"];

// Etiquetas fixas no globo.
const ETIQUETAS = ["Lobito", "Luanda", "Huambo", "Namibe"];

const COR_TERRA = new THREE.Color("#79a7ff");
const COR_AFRICA = new THREE.Color("#1fb0e0");
const COR_LOBITO = new THREE.Color("#bfeaf9");

/** Latitude/longitude (graus) -> posição na esfera. Este (E) fica à direita. */
function toVec(lat: number, lng: number, r = R) {
  const phi = (90 - lat) * DEG;
  const theta = (lng + 180) * DEG;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

function dentro(poly: Poligono, x: number, y: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      c = !c;
    }
  }
  return c;
}

/** Pontos de terra distribuídos uniformemente (espiral de Fibonacci). */
function pontosDeTerra(total = 12000) {
  const posicoes: number[] = [];
  const cores: number[] = [];
  const dourado = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < total; i++) {
    const y = 1 - (2 * (i + 0.5)) / total;
    const lat = Math.asin(y) / DEG;
    const lng = ((i * dourado) / DEG) % 360;
    const lngN = lng > 180 ? lng - 360 : lng < -180 ? lng + 360 : lng;

    if (AGUA.some((p) => dentro(p, lngN, lat))) continue;
    const indice = TERRA.findIndex((p) => dentro(p, lngN, lat));
    if (indice < 0) continue;

    const v = toVec(lat, lngN, R * 1.004);
    posicoes.push(v.x, v.y, v.z);
    const cor = indice === INDICE_AFRICA ? COR_AFRICA : COR_TERRA;
    cores.push(cor.r, cor.g, cor.b);
  }

  return {
    posicoes: new Float32Array(posicoes),
    cores: new Float32Array(cores),
  };
}

/** Pontos ao longo de um arco elevado entre dois pontos da esfera. */
function arco(a: THREE.Vector3, b: THREE.Vector3, segmentos = 90) {
  const angulo = a.angleTo(b);
  const altura = 0.06 + 0.34 * (angulo / Math.PI);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segmentos; i++) {
    const t = i / segmentos;
    const p = a.clone().lerp(b, t).normalize();
    p.multiplyScalar(R * 1.006 + Math.sin(Math.PI * t) * altura);
    pts.push(p);
  }
  return pts;
}

function texturaPonto() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

/** Pequeno losango que percorre as ligações (pulso de luz). */
function geometriaAviao() {
  const forma = new THREE.Shape();
  forma.moveTo(0.5, 0);
  forma.lineTo(0, 0.34);
  forma.lineTo(-0.5, 0);
  forma.lineTo(0, -0.34);
  forma.closePath();
  return new THREE.ShapeGeometry(forma);
}

function criarRenderer() {
  try {
    return new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
}

type Voo = {
  pts: THREE.Vector3[];
  linha: THREE.Line;
  aviao: THREE.Mesh;
  fase: number;
};

export function Globe({ className = "" }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const reduzir = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const renderer = criarRenderer();
    if (!renderer) return; // Sem WebGL: o fundo em CSS do hero continua visível.
    const rendererAtivo = renderer;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "pan-y";
    canvas.style.cursor = "grab";
    box.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    // Grupos: inclinação (X) > rotação (Y) > conteúdo do globo.
    const inclinacao = new THREE.Group();
    inclinacao.rotation.x = 0.22;
    const giro = new THREE.Group();
    inclinacao.add(giro);
    scene.add(inclinacao);

    const lobito = toVec(LOBITO.lat, LOBITO.lng);
    const rotacaoBase = Math.atan2(-lobito.x, lobito.z);

    // --- Esfera, atmosfera e grelha -------------------------------------
    giro.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(R * 0.99, 64, 64),
        new THREE.MeshBasicMaterial({ color: 0x021a3f }),
      ),
    );

    const atmosfera = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.16, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          varying vec3 vNormal;
          void main() {
            float i = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            gl_FragColor = vec4(0.30, 0.55, 1.0, 1.0) * i * 0.9;
          }`,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    scene.add(atmosfera);

    const grelha: number[] = [];
    const circulo = (fn: (t: number) => THREE.Vector3) => {
      for (let i = 0; i < 96; i++) {
        const a = fn(i / 96);
        const b = fn((i + 1) / 96);
        grelha.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    };
    [-60, -30, 0, 30, 60].forEach((lat) =>
      circulo((t) => toVec(lat, -180 + t * 360, R * 1.001)),
    );
    for (let lng = -180; lng < 180; lng += 30) {
      circulo((t) => toVec(-90 + t * 180, lng, R * 1.001));
    }
    const grelhaGeo = new THREE.BufferGeometry();
    grelhaGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(grelha), 3),
    );
    giro.add(
      new THREE.LineSegments(
        grelhaGeo,
        new THREE.LineBasicMaterial({
          color: 0x2a5bd7,
          transparent: true,
          opacity: 0.22,
        }),
      ),
    );

    // --- Terra (pontos) --------------------------------------------------
    const sprite = texturaPonto();
    const terra = pontosDeTerra();
    const terraGeo = new THREE.BufferGeometry();
    terraGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(terra.posicoes, 3),
    );
    terraGeo.setAttribute("color", new THREE.BufferAttribute(terra.cores, 3));
    giro.add(
      new THREE.Points(
        terraGeo,
        new THREE.PointsMaterial({
          size: 0.026,
          map: sprite,
          vertexColors: true,
          transparent: true,
          alphaTest: 0.05,
          depthWrite: false,
        }),
      ),
    );

    // --- Marcadores e voos ----------------------------------------------
    const marcadorGeo = new THREE.SphereGeometry(0.016, 12, 12);
    const marcadorMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    cidades.forEach((d) => {
      const m = new THREE.Mesh(marcadorGeo, marcadorMat);
      m.position.copy(toVec(d.lat, d.lng, R * 1.008));
      giro.add(m);
    });

    const lobitoMarca = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 16, 16),
      new THREE.MeshBasicMaterial({ color: COR_LOBITO }),
    );
    lobitoMarca.position.copy(lobito.clone().multiplyScalar(1.008));
    giro.add(lobitoMarca);

    const aneis = [0, 1].map((k) => {
      const anel = new THREE.Mesh(
        new THREE.RingGeometry(0.03, 0.038, 48),
        new THREE.MeshBasicMaterial({
          color: 0x1fb0e0,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      anel.position.copy(lobito.clone().multiplyScalar(1.01));
      anel.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        lobito.clone().normalize(),
      );
      giro.add(anel);
      return { anel, k };
    });

    const geoAviao = geometriaAviao();
    const matAviao = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    const voos: Voo[] = [];
    const arcosEstaticos: THREE.Line[] = [];

    cidades.forEach((d, i) => {
      const pts = arco(lobito, toVec(d.lat, d.lng));
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const ativo = VOOS_ATIVOS.includes(d.nome);

      const linha = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({
          color: ativo ? 0x7fd6f2 : 0x1fb0e0,
          transparent: true,
          opacity: ativo ? 0.95 : 0.28,
          depthWrite: false,
        }),
      );
      giro.add(linha);

      if (!ativo) {
        arcosEstaticos.push(linha);
        return;
      }

      const aviao = new THREE.Mesh(geoAviao, matAviao);
      aviao.scale.setScalar(0.085);
      giro.add(aviao);
      voos.push({ pts, linha, aviao, fase: (voos.length / 3 + i * 0.01) % 1 });
    });

    // Cometas: pequenos pontos de luz a percorrer os arcos estáticos.
    const nCometas = arcosEstaticos.length;
    const cometaPos = new Float32Array(nCometas * 3);
    const cometaGeo = new THREE.BufferGeometry();
    cometaGeo.setAttribute("position", new THREE.BufferAttribute(cometaPos, 3));
    giro.add(
      new THREE.Points(
        cometaGeo,
        new THREE.PointsMaterial({
          size: 0.05,
          map: sprite,
          color: 0xd6f1fa,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    const arcosPts = arcosEstaticos.map((l) => {
      const attr = l.geometry.getAttribute("position");
      const lista: THREE.Vector3[] = [];
      for (let i = 0; i < attr.count; i++) {
        lista.push(new THREE.Vector3().fromBufferAttribute(attr, i));
      }
      return lista;
    });

    // --- Estrelas de fundo --------------------------------------------------
    const estrelasPos = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      const v = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5,
      )
        .normalize()
        .multiplyScalar(7 + Math.random() * 4);
      estrelasPos.set([v.x, v.y, v.z], i * 3);
    }
    const estrelasGeo = new THREE.BufferGeometry();
    estrelasGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(estrelasPos, 3),
    );
    const estrelas = new THREE.Points(
      estrelasGeo,
      new THREE.PointsMaterial({
        size: 0.05,
        map: sprite,
        color: 0xcfe0ff,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    scene.add(estrelas);

    // --- Etiquetas HTML ligadas a pontos do globo ----------------------------
    const etiquetas = ETIQUETAS.map((nome) => {
      const alvo =
        nome === "Lobito"
          ? lobito.clone().multiplyScalar(1.02)
          : (() => {
              const d = cidades.find((x) => x.nome === nome);
              return d ? toVec(d.lat, d.lng, R * 1.03) : lobito.clone();
            })();
      const el = document.createElement("span");
      el.textContent = nome;
      el.className =
        nome === "Lobito"
          ? "pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-full bg-ember px-3 py-1 text-xs font-bold text-navy-deep opacity-0 shadow-glow transition-opacity duration-300"
          : "pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-navy opacity-0 backdrop-blur transition-opacity duration-300";
      box.appendChild(el);
      return { el, alvo };
    });

    // --- Interação (arrastar para rodar) ---------------------------------------
    let arrasto = 0;
    let velocidade = 0;
    let aArrastar = false;
    let ultimoX = 0;

    const aoPressionar = (e: PointerEvent) => {
      aArrastar = true;
      ultimoX = e.clientX;
      velocidade = 0;
      canvas.style.cursor = "grabbing";
      canvas.setPointerCapture(e.pointerId);
    };
    const aoMover = (e: PointerEvent) => {
      if (!aArrastar) return;
      const dx = e.clientX - ultimoX;
      ultimoX = e.clientX;
      velocidade = dx * 0.006;
      arrasto += velocidade;
      if (reduzir) desenhar(0);
    };
    const aoSoltar = (e: PointerEvent) => {
      aArrastar = false;
      canvas.style.cursor = "grab";
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };
    canvas.addEventListener("pointerdown", aoPressionar);
    canvas.addEventListener("pointermove", aoMover);
    canvas.addEventListener("pointerup", aoSoltar);
    canvas.addEventListener("pointercancel", aoSoltar);

    // --- Tamanho -----------------------------------------------------------
    let largura = 1;
    let altura = 1;
    const ajustar = () => {
      largura = box.clientWidth || 1;
      altura = box.clientHeight || 1;
      renderer.setSize(largura, altura, false);
      camera.aspect = largura / altura;
      camera.updateProjectionMatrix();
      if (reduzir) desenhar(0);
    };
    const observador = new ResizeObserver(ajustar);
    observador.observe(box);

    // --- Desenho -----------------------------------------------------------
    const ponto = new THREE.Vector3();
    const frente = new THREE.Vector3();
    const lado = new THREE.Vector3();
    const cima = new THREE.Vector3();
    const base = new THREE.Matrix4();

    function desenhar(t: number) {
      // Oscilação suave em torno do Lobito + rotação por arrasto.
      if (!aArrastar) {
        arrasto += velocidade;
        velocidade *= 0.94;
      }
      giro.rotation.y = rotacaoBase + Math.sin(t * 0.22) * 0.55 + arrasto;
      estrelas.rotation.y = t * 0.01;

      // Anéis pulsantes no Lobito.
      aneis.forEach(({ anel, k }) => {
        const f = ((t + k * 0.9) % 1.8) / 1.8;
        anel.scale.setScalar(1 + f * 3.2);
        (anel.material as THREE.MeshBasicMaterial).opacity = (1 - f) * 0.9;
      });

      // Pulsos de luz e rasto progressivo.
      voos.forEach((v) => {
        const f = reduzir ? 0.55 : (t * 0.07 + v.fase) % 1;
        const n = v.pts.length - 1;
        const idx = Math.min(n - 1, Math.floor(f * n));
        const frac = f * n - idx;
        ponto.copy(v.pts[idx]).lerp(v.pts[idx + 1], frac);

        frente
          .copy(v.pts[idx + 1])
          .sub(v.pts[idx])
          .normalize();
        cima.copy(ponto).normalize();
        frente.addScaledVector(cima, -frente.dot(cima)).normalize();
        lado.crossVectors(cima, frente);
        base.makeBasis(frente, lado, cima);
        v.aviao.quaternion.setFromRotationMatrix(base);
        v.aviao.position.copy(ponto).addScaledVector(cima, 0.012);
        v.linha.geometry.setDrawRange(0, Math.max(2, idx + 2));
      });

      // Cometas nos arcos estáticos.
      arcosPts.forEach((pts, i) => {
        const f = reduzir ? 0.4 : (t * 0.1 + i * 0.173) % 1;
        const n = pts.length - 1;
        const idx = Math.min(n - 1, Math.floor(f * n));
        ponto.copy(pts[idx]).lerp(pts[idx + 1], f * n - idx);
        cometaPos.set([ponto.x, ponto.y, ponto.z], i * 3);
      });
      cometaGeo.attributes.position.needsUpdate = true;

      // Etiquetas: visíveis só na face voltada para a câmara.
      giro.updateWorldMatrix(true, false);
      etiquetas.forEach(({ el, alvo }) => {
        ponto.copy(alvo).applyMatrix4(giro.matrixWorld);
        const visivel = ponto.z > 0.25;
        ponto.project(camera);
        const x = (ponto.x * 0.5 + 0.5) * largura;
        const y = (-ponto.y * 0.5 + 0.5) * altura;
        el.style.transform = `translate(${x + 10}px, ${y - 12}px)`;
        el.style.opacity = visivel ? "1" : "0";
      });

      rendererAtivo.render(scene, camera);
    }

    ajustar();

    // --- Loop ----------------------------------------------------------------
    let frameId = 0;
    let visivelNoEcra = true;
    const inicio = performance.now();
    const loop = () => {
      frameId = requestAnimationFrame(loop);
      if (!visivelNoEcra) return;
      desenhar((performance.now() - inicio) / 1000);
    };

    const io = new IntersectionObserver(
      ([entrada]) => {
        visivelNoEcra = entrada.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(box);

    if (reduzir) desenhar(0);
    else loop();

    // --- Limpeza ----------------------------------------------------------------
    return () => {
      cancelAnimationFrame(frameId);
      io.disconnect();
      observador.disconnect();
      canvas.removeEventListener("pointerdown", aoPressionar);
      canvas.removeEventListener("pointermove", aoMover);
      canvas.removeEventListener("pointerup", aoSoltar);
      canvas.removeEventListener("pointercancel", aoSoltar);

      scene.traverse((obj) => {
        const o = obj as THREE.Mesh;
        if (o.geometry) o.geometry.dispose();
        const mat = o.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      sprite.dispose();
      renderer.dispose();
      canvas.remove();
      etiquetas.forEach(({ el }) => el.remove());
    };
  }, []);

  return (
    <div
      ref={boxRef}
      aria-hidden
      className={"relative aspect-square w-full " + className}
    />
  );
}
