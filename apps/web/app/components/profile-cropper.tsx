'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface ProfileCropperProps {
  imageFile: File;
  onCropSave: (blob: Blob) => void;
  onCancel: () => void;
}

export function ProfileCropper({ imageFile, onCropSave, onCancel }: ProfileCropperProps) {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [zoom, setZoom] = useState(1);
  const [minZoom, setMinZoom] = useState(1);
  const [maxZoom, setMaxZoom] = useState(3);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Crop area is fixed 1:1 square
  const CROP_SIZE = 300;

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageSrc(e.target?.result as string);
    };
    reader.readAsDataURL(imageFile);
  }, [imageFile]);

  useEffect(() => {
    if (naturalSize) {
      const scaledW = naturalSize.width * zoom;
      const scaledH = naturalSize.height * zoom;
      const maxOffsetX = Math.max(0, (scaledW - CROP_SIZE) / 2);
      const maxOffsetY = Math.max(0, (scaledH - CROP_SIZE) / 2);

      setOffset((prev) => ({
        x: Math.max(-maxOffsetX, Math.min(maxOffsetX, prev.x)),
        y: Math.max(-maxOffsetY, Math.min(maxOffsetY, prev.y)),
      }));
    }
  }, [zoom, naturalSize]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    setNaturalSize({ width: w, height: h });
    const calculatedMinZoom = Math.max(CROP_SIZE / w, CROP_SIZE / h);
    setMinZoom(calculatedMinZoom);
    setMaxZoom(calculatedMinZoom * 3);
    setZoom(calculatedMinZoom);
    setOffset({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    lastMousePos.current = { x: clientX, y: clientY };
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

      const deltaX = clientX - lastMousePos.current.x;
      const deltaY = clientY - lastMousePos.current.y;

      lastMousePos.current = { x: clientX, y: clientY };

      setOffset((prev) => {
        let newX = prev.x + deltaX;
        let newY = prev.y + deltaY;

        if (naturalSize) {
          const scaledW = naturalSize.width * zoom;
          const scaledH = naturalSize.height * zoom;
          const maxOffsetX = Math.max(0, (scaledW - CROP_SIZE) / 2);
          const maxOffsetY = Math.max(0, (scaledH - CROP_SIZE) / 2);
          newX = Math.max(-maxOffsetX, Math.min(maxOffsetX, newX));
          newY = Math.max(-maxOffsetY, Math.min(maxOffsetY, newY));
        }
        return { x: newX, y: newY };
      });
    },
    [isDragging, naturalSize, zoom],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleMouseMove, { passive: false });
      window.addEventListener('touchend', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleSave = () => {
    if (!imageRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = CROP_SIZE;
    canvas.height = CROP_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imageRef.current;

    // Calculate the drawing parameters to match what's seen in the UI
    // The zoom is the absolute scale relative to the natural image dimensions.

    const scaledWidth = img.naturalWidth * zoom;
    const scaledHeight = img.naturalHeight * zoom;

    const drawX = (CROP_SIZE - scaledWidth) / 2 + offset.x;
    const drawY = (CROP_SIZE - scaledHeight) / 2 + offset.y;

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, CROP_SIZE, CROP_SIZE);

    ctx.drawImage(img, drawX, drawY, scaledWidth, scaledHeight);

    canvas.toBlob(
      (blob) => {
        if (blob) onCropSave(blob);
      },
      'image/jpeg',
      0.9,
    );
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0,0,0,0.85)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '24px',
          width: '90%',
          maxWidth: '400px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <h3 style={{ margin: 0 }}>Crop Profile Picture</h3>

        {/* Crop Area */}
        <div
          style={{
            position: 'relative',
            width: `${CROP_SIZE}px`,
            height: `${CROP_SIZE}px`,
            margin: '0 auto',
            overflow: 'hidden',
            borderRadius: '8px',
            backgroundColor: '#eee',
            cursor: isDragging ? 'grabbing' : 'grab',
          }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
        >
          {imageSrc && (
            <img
              ref={imageRef}
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              onLoad={handleImageLoad}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
                width: naturalSize ? `${naturalSize.width}px` : 'auto',
                height: naturalSize ? `${naturalSize.height}px` : 'auto',
                pointerEvents: 'none',
              }}
            />
          )}
          {/* Overlay grid / mask to show 1:1 boundary clearly (optional since the container is already 1:1) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.5)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Zoom Control */}
        <div>
          <label
            style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}
          >
            Zoom
          </label>
          <input
            type="range"
            min={minZoom}
            max={maxZoom}
            step={(maxZoom - minZoom) / 100}
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            type="button"
            onClick={onCancel}
            className="btn-small"
            style={{ background: 'transparent', border: '1px solid #ccc', color: '#333' }}
          >
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="btn-small">
            Save Photo
          </button>
        </div>
      </div>
    </div>
  );
}
