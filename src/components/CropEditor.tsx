import { useEffect, useState, type CSSProperties } from "react";
import Cropper, { type Area } from "react-easy-crop";
import type { CardImage, Crop } from "../types";
import { CARD_ASPECT, WIDE_ASPECT, fullUrl } from "../cloudinary";

type Size = { width: number; height: number };

type Props = {
  image: CardImage;
  name: string;
  onSave: (crop: Crop, wideCrop: Crop) => void;
  onCancel: () => void;
};

// One frame holds both card shapes, centred on each other (like YouTube's banner crop):
// the tall desktop card uses the frame's full height, the wide phone card its full width.
// The frame's shape sits halfway between the two, so each card loses the same share.
const FRAME_ASPECT = Math.sqrt(CARD_ASPECT * WIDE_ASPECT);
const DESKTOP_W = CARD_ASPECT / FRAME_ASPECT; // desktop card's share of the frame's width
const PHONE_H = FRAME_ASPECT / WIDE_ASPECT; // phone card's share of the frame's height

const whole = (a: Area): Crop => ({
  x: Math.round(a.x), y: Math.round(a.y), width: Math.round(a.width), height: Math.round(a.height),
});

// The frame (in picture pixels) split into the two cards.
function split(f: Area) {
  const dw = f.height * CARD_ASPECT;
  const ph = f.width / WIDE_ASPECT;
  return {
    desktop: { x: f.x + (f.width - dw) / 2, y: f.y, width: dw, height: f.height },
    phone: { x: f.x, y: f.y + (f.height - ph) / 2, width: f.width, height: ph },
  };
}

// Rebuild the frame from what was saved, so re-cropping starts where you left off.
function savedFrame({ crop, wideCrop }: CardImage): Area | undefined {
  if (crop && wideCrop) return { x: wideCrop.x, y: crop.y, width: wideCrop.width, height: crop.height };
  if (crop) {
    const width = crop.height * FRAME_ASPECT;
    return { x: Math.max(0, crop.x + (crop.width - width) / 2), y: crop.y, width, height: crop.height };
  }
  return undefined;
}

// Drag to move, scroll / pinch / slider to zoom.
export function CropEditor({ image, name, onSave, onCancel }: Props) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [frame, setFrame] = useState<Area | null>(null);
  const [frameSize, setFrameSize] = useState<Size | null>(null);
  const [natural, setNatural] = useState<Size | null>(null);
  const src = fullUrl(image);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onCancel(); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onCancel]);

  const cards = frame ? split(frame) : null;

  function save() {
    if (!cards) return;
    onSave(whole(cards.desktop), whole(cards.phone));
  }

  return (
    <div className="crop-overlay" role="dialog" aria-modal="true" aria-label="Crop picture">
      <div className="crop-stage">
        <Cropper
          image={src}
          crop={pos}
          zoom={zoom}
          maxZoom={5}
          aspect={FRAME_ASPECT}
          initialCroppedAreaPixels={savedFrame(image)}
          onCropChange={setPos}
          onZoomChange={setZoom}
          onCropAreaChange={(_, px) => setFrame(px)}
          onCropSizeChange={setFrameSize}
          onMediaLoaded={(m) => setNatural({ width: m.naturalWidth, height: m.naturalHeight })}
          objectFit="contain"
          showGrid={false}
          classes={{ cropAreaClassName: "crop-frame" }}
        />
        {frameSize && (
          <div
            className="guides"
            aria-hidden="true"
            style={{ width: frameSize.width, height: frameSize.height, "--dw": DESKTOP_W, "--ph": PHONE_H } as CSSProperties}
          >
            <i className="unseen tl" /><i className="unseen tr" /><i className="unseen bl" /><i className="unseen br" />
            <div className="guide desktop"><span>Desktop</span></div>
            <div className="guide phone"><span>Phone</span></div>
          </div>
        )}
      </div>
      <div className="crop-bar">
        <div className="previews">
          <Preview label="Desktop" src={src} natural={natural} rect={cards?.desktop} aspect={CARD_ASPECT} name={name} />
          <Preview label="Phone" src={src} natural={natural} rect={cards?.phone} aspect={WIDE_ASPECT} name={name} />
        </div>
        <input
          className="zoom"
          type="range"
          min={1}
          max={5}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Zoom"
        />
        <div className="crop-actions">
          <button className="pill" onClick={onCancel}>Cancel</button>
          <button className="pill solid" onClick={save} disabled={!cards}>Save</button>
        </div>
      </div>
    </div>
  );
}

type PreviewProps = {
  label: string;
  src: string;
  natural: Size | null;
  rect: Area | undefined;
  aspect: number;
  name: string;
};

// A small card showing exactly the part of the picture that card will use.
function Preview({ label, src, natural, rect, aspect, name }: PreviewProps) {
  let style: CSSProperties = { aspectRatio: aspect };
  if (natural && rect) {
    const at = (offset: number, size: number, total: number) =>
      total - size < 1 ? 0 : (offset / (total - size)) * 100;
    style = {
      ...style,
      backgroundImage: `url("${src}")`,
      backgroundSize: `${(natural.width / rect.width) * 100}% ${(natural.height / rect.height) * 100}%`,
      backgroundPosition: `${at(rect.x, rect.width, natural.width)}% ${at(rect.y, rect.height, natural.height)}%`,
    };
  }
  return (
    <figure className="preview">
      <div className="preview-card" style={style}>
        <div className="preview-shade" />
        <span className="preview-name">{name || "Untitled"}</span>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}
