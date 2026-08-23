'use client';

import Image from 'next/image';
import { floorMaterials, TileMaterial, wallMaterials } from '@/lib/materials';

type MaterialSidebarProps = {
  open: boolean;
  splitWall: boolean;
  mainWallMaterialId: string;
  showerWallMaterialId: string;
  mainFloorMaterialId: string;
  showerFloorMaterialId: string;
  onClose: () => void;
  onSplitWallChange: (value: boolean) => void;
  onMainWallMaterialChange: (id: string) => void;
  onShowerWallMaterialChange: (id: string) => void;
  onMainFloorMaterialChange: (id: string) => void;
  onShowerFloorMaterialChange: (id: string) => void;
};

function MaterialGrid({ materials, selectedId, onSelect }: { materials: TileMaterial[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="material-grid">
      {materials.map((material) => {
        const selected = material.id === selectedId;
        return (
          <button type="button" className={`material-card${selected ? ' material-card--selected' : ''}`} aria-pressed={selected} key={material.id} onClick={() => onSelect(material.id)}>
            <span className="material-card__image">
              <Image src={material.texture} alt={material.name} fill sizes="150px" />
              {selected && <span className="material-card__check">✓</span>}
            </span>
            <span className="material-card__name">{material.name}</span>
            <span className="material-card__meta">{Math.round(material.width * 100)} × {Math.round(material.height * 100)} cm</span>
            <span className="material-card__serial">{material.serial}</span>
          </button>
        );
      })}
    </div>
  );
}

function SectionTitle({ number, title }: { number: string; title: string }) {
  return <div className="config-section__heading"><span>{number}</span><h2>{title}</h2></div>;
}

export default function MaterialSidebar(props: MaterialSidebarProps) {
  return (
    <aside className={`config-panel${props.open ? ' config-panel--open' : ''}`}>
      <div className="config-panel__header">
        <div><p className="eyebrow">Material studio</p><h1>Bathroom 01</h1><p className="config-panel__subtitle">2.40 × 2.20 m · Contemporary</p></div>
        <button className="icon-button config-panel__close" onClick={props.onClose} aria-label="Close materials">×</button>
      </div>
      <div className="config-panel__scroll">
        <section className="config-section">
          <SectionTitle number="01" title="Main walls" />
          <MaterialGrid materials={wallMaterials} selectedId={props.mainWallMaterialId} onSelect={props.onMainWallMaterialChange} />
        </section>
        <section className="config-section">
          <div className="config-section__row">
            <SectionTitle number="02" title="Shower walls" />
            <label className="switch" title="Use a separate shower material">
              <input type="checkbox" checked={props.splitWall} onChange={(event) => props.onSplitWallChange(event.target.checked)} />
              <span className="switch__track"><span /></span>
            </label>
          </div>
          <p className="config-hint">Use a contrasting finish inside the shower zone.</p>
          <div className={props.splitWall ? '' : 'disabled-section'}>
            <MaterialGrid materials={wallMaterials} selectedId={props.showerWallMaterialId} onSelect={props.onShowerWallMaterialChange} />
          </div>
        </section>
        <section className="config-section">
          <SectionTitle number="03" title="Bathroom floor" />
          <MaterialGrid materials={floorMaterials} selectedId={props.mainFloorMaterialId} onSelect={props.onMainFloorMaterialChange} />
        </section>
        <section className="config-section">
          <SectionTitle number="04" title="Shower floor" />
          <MaterialGrid materials={floorMaterials} selectedId={props.showerFloorMaterialId} onSelect={props.onShowerFloorMaterialChange} />
        </section>
      </div>
      <div className="config-panel__footer"><span><i /> Live configuration</span><span>3 mm grout</span></div>
    </aside>
  );
}
