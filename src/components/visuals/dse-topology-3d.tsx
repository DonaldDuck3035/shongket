"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { ArrowUpRight, Layers, RotateCcw } from "lucide-react";
import type { SectorSummary } from "@/lib/types";
import { formatCrore, formatPct } from "@/lib/utils";

function FallbackHeatmapGrid({
  sectors,
  selected,
  onSelect,
}: {
  sectors: SectorSummary[];
  selected: SectorSummary | null;
  onSelect: (s: SectorSummary) => void;
}) {
  const maxTurn = Math.max(...sectors.map((s) => s.turnoverCr), 1);
  return (
    <div className="grid h-full w-full grid-cols-2 gap-2.5 p-4 sm:grid-cols-3 lg:grid-cols-4 items-end content-center">
      {sectors.map((sec) => {
        const hPct = Math.max(24, Math.round((sec.turnoverCr / maxTurn) * 100));
        const up = sec.changePct >= 0;
        const active = selected?.sector === sec.sector;
        return (
          <button
            key={sec.sector}
            type="button"
            onClick={() => onSelect(sec)}
            className={`group flex flex-col justify-between rounded-md border p-3 text-left transition-colors cursor-pointer ${
              active
                ? "border-[var(--accent-100)] bg-[var(--bg-300)]"
                : "border-[var(--border-100)] bg-[var(--bg-200)] hover:border-[var(--border-200)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--fg-200)]">{sec.shortName}</span>
              <span
                className={`font-mono text-[11px] font-medium tabular-nums ${
                  up ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"
                }`}
              >
                {formatPct(sec.changePct)}
              </span>
            </div>
            <div className="mt-3 h-10 w-full flex items-end">
              <div
                className="w-full rounded-[3px] transition-all duration-200"
                style={{
                  height: `${hPct}%`,
                  background: up ? "#089981" : "#f23645",
                  opacity: active ? 0.95 : 0.7,
                }}
              />
            </div>
            <div className="mt-2 font-mono text-[11px] tabular-nums text-[var(--fg-300)]">
              {formatCrore(sec.turnoverCr, 1)}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function DseMarketTopology3D({
  sectors,
  heightClass = "h-[430px]",
}: {
  sectors: SectorSummary[];
  heightClass?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<SectorSummary | null>(sectors[0] ?? null);
  const [fallback2D, setFallback2D] = useState(false);
  const resetRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      queueMicrotask(() => setFallback2D(true));
      return;
    }

    const container = containerRef.current;
    if (!container || sectors.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setFallback2D(true));
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const defaultCam = new THREE.Vector3(6.8, 6.2, 8.6);
    camera.position.copy(defaultCam);
    camera.lookAt(0, 0.6, 0);

    // Cool institutional financial-terminal lighting (TradingView/Koyfin midnight + cobalt rim)
    const ambient = new THREE.AmbientLight(0xd1d4dc, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf3f6fb, 1.45);
    keyLight.position.set(8, 12, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x2962ff, 20, 24);
    rimLight.position.set(-5.5, 4.8, -4.5);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(11, 22, 0x2a334a, 0x1a2030);
    grid.position.y = -0.02;
    scene.add(grid);

    const maxTurnover = Math.max(...sectors.map((s) => s.turnoverCr), 1);
    const maxCap = Math.max(...sectors.map((s) => s.marketCapCr), 1);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const disposables: { dispose: () => void }[] = [];
    const pickables: THREE.Mesh[] = [];
    const barCaps: { mesh: THREE.Mesh; sector: SectorSummary; baseY: number; phase: number }[] = [];

    const edgeMat = new THREE.LineBasicMaterial({ color: 0x5b9cf6, transparent: true, opacity: 0.24 });
    disposables.push(edgeMat);

    const anchorPositions: THREE.Vector3[] = [];

    sectors.forEach((sec, idx) => {
      const colHeight = 0.45 + (sec.turnoverCr / maxTurnover) * 2.95;
      const footprint = 0.62 + (sec.marketCapCr / maxCap) * 0.56;
      // Strict TradingView directional semantics: #089981 gain, #f23645 loss, #787b86 flat
      const colorHex = sec.changePct > 0.25 ? 0x089981 : sec.changePct < -0.25 ? 0xf23645 : 0x787b86;

      const geo = new THREE.BoxGeometry(footprint, colHeight, footprint);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x171d2b,
        roughness: 0.38,
        metalness: 0.42,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(sec.x, colHeight / 2, sec.z);
      mesh.userData = { sector: sec };
      pivot.add(mesh);
      pickables.push(mesh);
      disposables.push(geo, mat);

      const edgesGeo = new THREE.EdgesGeometry(geo);
      const lines = new THREE.LineSegments(edgesGeo, edgeMat);
      mesh.add(lines);
      disposables.push(edgesGeo);

      const capGeo = new THREE.BoxGeometry(footprint * 0.96, 0.08, footprint * 0.96);
      const capMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.2,
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(sec.x, colHeight + 0.05, sec.z);
      cap.userData = { sector: sec };
      pivot.add(cap);
      pickables.push(cap);
      barCaps.push({ mesh: cap, sector: sec, baseY: colHeight + 0.05, phase: idx * 0.6 });
      disposables.push(capGeo, capMat);

      anchorPositions.push(new THREE.Vector3(sec.x, colHeight + 0.14, sec.z));
    });

    // Inter-sector Cobalt Blue liquidity pulse arcs
    const pulseParticles: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; speed: number; offset: number }[] = [];
    const pulseGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0x5b9cf6 });
    const arcMat = new THREE.LineBasicMaterial({ color: 0x2962ff, transparent: true, opacity: 0.36 });
    disposables.push(pulseGeo, pulseMat, arcMat);

    for (let i = 0; i < Math.min(anchorPositions.length - 1, 7); i += 1) {
      const a = anchorPositions[i];
      const b = anchorPositions[(i + 2) % anchorPositions.length];
      const mid = new THREE.Vector3((a.x + b.x) / 2, Math.max(a.y, b.y) + 1.35, (a.z + b.z) / 2);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const curveGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
      const arcLine = new THREE.Line(curveGeo, arcMat);
      pivot.add(arcLine);
      disposables.push(curveGeo);

      const pMesh = new THREE.Mesh(pulseGeo, pulseMat);
      pivot.add(pMesh);
      pulseParticles.push({ mesh: pMesh, curve, speed: 0.18 + i * 0.025, offset: i * 0.17 });
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);
    let dragging = false;
    let lastX = 0;
    let targetRotY = -0.18;
    let currentRotY = -0.18;
    let hoverLockedSector: SectorSummary | null = null;

    resetRef.current = () => {
      targetRotY = -0.18;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (dragging) {
        targetRotY += (e.clientX - lastX) * 0.008;
        lastX = e.clientX;
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(pickables, false);
        if (hits.length > 0) {
          const hitSector = hits[0].object.userData?.sector as SectorSummary | undefined;
          if (hitSector && hitSector.sector !== hoverLockedSector?.sector) {
            hoverLockedSector = hitSector;
            setSelected(hitSector);
            renderer.domElement.style.cursor = "pointer";
          }
        } else {
          renderer.domElement.style.cursor = dragging ? "grabbing" : "grab";
        }
      }
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointermove", onPointerMove);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 200);
      const h = Math.max(entry.contentRect.height, 200);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!inView) return;

      const t = clock.getElapsedTime();
      if (!dragging) {
        targetRotY += 0.0009;
      }
      currentRotY += (targetRotY - currentRotY) * 0.08;
      pivot.rotation.y = currentRotY;

      for (const cap of barCaps) {
        cap.mesh.position.y = cap.baseY + Math.sin(t * 2 + cap.phase) * 0.028;
      }
      for (const p of pulseParticles) {
        const u = (t * p.speed + p.offset) % 1;
        p.curve.getPointAt(u, p.mesh.position);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [sectors]);

  return (
    <div className="relative overflow-hidden rounded-lg border border-[var(--border-100)] bg-[var(--bg-content)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-100)] bg-[var(--bg-200)] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--fg-200)]">
          <Layers className="h-3.5 w-3.5 text-[var(--accent-200)]" />
          <span>DSE Sector Liquidity Topology</span>
          <span className="hidden sm:inline text-[var(--fg-300)]">· Height: Turnover · Cap: A/D Momentum</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFallback2D((v) => !v)}
            className="rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] px-2.5 py-1 font-mono text-[10px] uppercase text-[var(--fg-300)] hover:text-[var(--fg-200)] cursor-pointer"
          >
            {fallback2D ? "3D View" : "2D Heatmap"}
          </button>
          {!fallback2D ? (
            <button
              type="button"
              onClick={() => resetRef.current?.()}
              aria-label="Reset camera"
              className="rounded-md border border-[var(--border-100)] bg-[var(--bg-content)] p-1 text-[var(--fg-300)] hover:text-[var(--fg-200)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          ) : null}
        </div>
      </div>

      <div className={`relative w-full ${heightClass} terminal-grid-bg`}>
        {fallback2D ? (
          <FallbackHeatmapGrid sectors={sectors} selected={selected} onSelect={setSelected} />
        ) : (
          <div ref={containerRef} className="h-full w-full" />
        )}

        {selected ? (
          <div className="pointer-events-auto absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[295px] rounded-md border border-[var(--border-200)] bg-[var(--bg-100)]/95 p-3.5 backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[var(--fg-200)]">{selected.sector}</div>
                <div className="mt-0.5 font-mono text-[11px] tabular-nums text-[var(--fg-300)]">
                  Breadth: {selected.advances}↑ {selected.declines}↓ {selected.unchanged}–
                </div>
              </div>
              <span
                className={`font-mono text-xs font-semibold tabular-nums ${
                  selected.changePct >= 0 ? "text-[var(--delta-up)]" : "text-[var(--delta-down)]"
                }`}
              >
                {formatPct(selected.changePct)}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[var(--border-100)] pt-2.5 font-mono text-[11px] tabular-nums">
              <div>
                <div className="text-[10px] text-[var(--fg-300)]">Turnover</div>
                <div className="text-[var(--fg-100)]">{formatCrore(selected.turnoverCr, 1)}</div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--fg-300)]">Avg P/E</div>
                <div className="text-[var(--fg-100)]">{selected.avgPe > 0 ? `${selected.avgPe}×` : "N/A"}</div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--fg-300)]">Leader</div>
                <Link
                  href={`/company/${selected.topMoverTicker}`}
                  className="inline-flex items-center gap-0.5 text-[var(--accent-200)] hover:underline"
                >
                  {selected.topMoverTicker}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
