'use client';

import { useState } from 'react';
import BathroomCanvas, { RenderQuality } from '@/components/bathroom/BathroomCanvas';
import MaterialSidebar from '@/components/ui/MaterialSidebar';

const defaults = { splitWall: true, mainWall: 'white-tile', showerWall: 'anthracite-tile', mainFloor: 'floor-grey', showerFloor: 'floor-anthracite' };

export default function Home() {
  const [panelOpen, setPanelOpen] = useState(true);
  const [splitWall, setSplitWall] = useState(defaults.splitWall);
  const [mainWallMaterialId, setMainWallMaterialId] = useState(defaults.mainWall);
  const [showerWallMaterialId, setShowerWallMaterialId] = useState(defaults.showerWall);
  const [mainFloorMaterialId, setMainFloorMaterialId] = useState(defaults.mainFloor);
  const [showerFloorMaterialId, setShowerFloorMaterialId] = useState(defaults.showerFloor);
  const [quality, setQuality] = useState<RenderQuality>('high');
  const [resetSignal, setResetSignal] = useState(0);

  function resetConfiguration() {
    setSplitWall(defaults.splitWall); setMainWallMaterialId(defaults.mainWall); setShowerWallMaterialId(defaults.showerWall);
    setMainFloorMaterialId(defaults.mainFloor); setShowerFloorMaterialId(defaults.showerFloor); setResetSignal((value) => value + 1);
  }

  async function toggleFullscreen() {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  }

  function saveImage() {
    const canvas = document.querySelector<HTMLCanvasElement>('.viewer canvas');
    if (!canvas) return;
    const link = document.createElement('a'); link.download = 'bathroom-01.png'; link.href = canvas.toDataURL('image/png'); link.click();
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="topbar__brand">
          <button className="icon-button topbar__menu" onClick={() => setPanelOpen((value) => !value)} aria-label="Toggle materials">☰</button>
          <div className="brand-mark">H</div><div><strong>HORIZONTE</strong><span>SPACES</span></div>
        </div>
        <div className="topbar__project"><span>Interior configurator</span><strong>Bathroom 01</strong><i>Saved</i></div>
        <div className="topbar__actions">
          <label className="quality-select"><span>Quality</span><select value={quality} onChange={(event) => setQuality(event.target.value as RenderQuality)}><option value="balanced">Balanced</option><option value="high">High</option><option value="ultra">Ultra</option></select></label>
          <button className="topbar-button topbar-button--ghost" onClick={resetConfiguration}>Reset</button>
          <button className="topbar-button" onClick={saveImage}>Save view</button>
        </div>
      </header>
      <div className="workspace">
        <MaterialSidebar open={panelOpen} splitWall={splitWall} mainWallMaterialId={mainWallMaterialId} showerWallMaterialId={showerWallMaterialId} mainFloorMaterialId={mainFloorMaterialId} showerFloorMaterialId={showerFloorMaterialId} onClose={() => setPanelOpen(false)} onSplitWallChange={setSplitWall} onMainWallMaterialChange={setMainWallMaterialId} onShowerWallMaterialChange={setShowerWallMaterialId} onMainFloorMaterialChange={setMainFloorMaterialId} onShowerFloorMaterialChange={setShowerFloorMaterialId} />
        <section className="viewer">
          <BathroomCanvas splitWall={splitWall} mainWallMaterialId={mainWallMaterialId} showerWallMaterialId={showerWallMaterialId} mainFloorMaterialId={mainFloorMaterialId} showerFloorMaterialId={showerFloorMaterialId} quality={quality} resetSignal={resetSignal} />
          <div className="viewer__badge"><span>Bathroom 01</span><strong>Live 3D preview</strong></div>
          <div className="viewer__instructions">Drag to rotate <i /> Scroll to zoom</div>
          <div className="viewer-toolbar">
            <button onClick={() => setResetSignal((value) => value + 1)} title="Reset camera">↺<span>Reset view</span></button>
            <button onClick={toggleFullscreen} title="Fullscreen">⛶<span>Fullscreen</span></button>
            <button onClick={saveImage} title="Save image">▣<span>Snapshot</span></button>
          </div>
        </section>
      </div>
      {panelOpen && <button className="mobile-overlay" aria-label="Close menu" onClick={() => setPanelOpen(false)} />}
    </main>
  );
}
