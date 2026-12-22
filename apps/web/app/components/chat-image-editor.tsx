'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface ChatImageEditorProps {
  imageFile: File;
  onSend: (blob: Blob) => void;
  onCancel: () => void;
}

export function ChatImageEditor({ imageFile, onSend, onCancel }: ChatImageEditorProps) {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  
  const lastMousePos = useRef({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageSrc(e.target?.result as string);
    };
    reader.readAsDataURL(imageFile);
  }, [imageFile]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    setNaturalSize({ width: w, height: h });
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const rotateImage = () => {
    setRotation((prev) => (prev + 90) % 360);
    // Reset offset when rotating to avoid weird clipping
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

      setOffset((prev) => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY,
      }));
    },
    [isDragging],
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
    if (!imageRef.current || !naturalSize) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imageRef.current;
    
    // For free crop, we output whatever is visible in the container.
    // The container matches the aspect ratio of the rotated image (or limits it to a max height)
    
    // We will render the full natural size but scaled/rotated and offset
    const isRotated = rotation === 90 || rotation === 270;
    
    const containerWidth = isRotated ? naturalSize.height : naturalSize.width;
    const containerHeight = isRotated ? naturalSize.width : naturalSize.height;
    
    // We want the final canvas to be scaled down if it's too huge, but let's keep original aspect
    const MAX_DIMENSION = 1200;
    let scale = 1;
    if (containerWidth > MAX_DIMENSION || containerHeight > MAX_DIMENSION) {
        scale = Math.min(MAX_DIMENSION / containerWidth, MAX_DIMENSION / containerHeight);
    }

    // Output canvas size based on what the user sees (container scaled)
    canvas.width = containerWidth * scale;
    canvas.height = containerHeight * scale;

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    
    // Center point of canvas
    ctx.translate(canvas.width / 2, canvas.height / 2);
    
    // Apply user's pan offset
    // The offset on screen is in screen pixels, but here we need it in canvas pixels.
    // Since we're making a simple editor, let's assume the user pan offset applies directly scaled
    ctx.translate(offset.x * scale, offset.y * scale);
    
    // Apply user's zoom
    ctx.scale(zoom, zoom);
    
    // Apply rotation
    ctx.rotate((rotation * Math.PI) / 180);
    
    // Draw image centered
    const drawWidth = naturalSize.width * scale;
    const drawHeight = naturalSize.height * scale;
    
    ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    
    ctx.restore();

    canvas.toBlob(
      (blob) => {
        if (blob) onSend(blob);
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
        zIndex: 10000, // Very high to sit over everything
      }}
    >
      <div
        style={{
          background: '#111',
          borderRadius: '12px',
          padding: '24px',
          width: '90%',
          maxWidth: '500px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          color: '#fff'
        }}
      >
        <h3 style={{ margin: 0 }}>Preview Image</h3>

        {/* Crop Area */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '400px',
            margin: '0 auto',
            overflow: 'hidden',
            borderRadius: '8px',
            backgroundColor: '#000',
            cursor: isDragging ? 'grabbing' : 'grab',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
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
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                maxWidth: '100%',
                maxHeight: '100%',
                pointerEvents: 'none',
                transition: isDragging ? 'none' : 'transform 0.2s', // Smooth rotation
              }}
            />
          )}
        </div>

        {/* Controls */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label style={{ fontSize: '14px', fontWeight: 500 }}>Zoom</label>
            <button 
                type="button" 
                onClick={rotateImage}
                style={{ background: 'var(--pink)', color: '#fff', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', fontSize: '12px' }}
            >
                Rotate 90°
            </button>
          </div>
          <input
            type="range"
            min={0.5}
            max={3}
            step={0.1}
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
            style={{ background: 'transparent', border: '1px solid #555', color: '#fff', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}
          >
            Discard
          </button>
          <button 
            type="button" 
            onClick={handleSave} 
            className="btn-small"
            style={{ background: 'var(--pink)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Send Image
          </button>
        </div>
      </div>
    </div>
  );
}
