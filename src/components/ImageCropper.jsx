import React, { useState, useRef, useEffect } from 'react';

const ImageCropper = ({ imageSrc, onCropComplete, onCancel, aspectRatio = 1 }) => {
    const canvasRef = useRef(null);
    const [crop, setCrop] = useState({ x: 0, y: 0, width: 200, height: 200 });
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [resizeHandle, setResizeHandle] = useState(null);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const imageRef = useRef(null);

    useEffect(() => {
        const img = new Image();
        img.onload = () => {
            imageRef.current = img;
            const maxWidth = 600;
            const maxHeight = 400;
            let width = img.width;
            let height = img.height;

            if (width > maxWidth || height > maxHeight) {
                const ratio = Math.min(maxWidth / width, maxHeight / height);
                width *= ratio;
                height *= ratio;
            }

            setImageSize({ width, height });

            const cropSize = Math.min(width, height) * 0.7;
            setCrop({
                x: (width - cropSize) / 2,
                y: (height - cropSize) / 2,
                width: cropSize,
                height: cropSize
            });

            drawCanvas(img, width, height, {
                x: (width - cropSize) / 2,
                y: (height - cropSize) / 2,
                width: cropSize,
                height: cropSize
            });
        };
        img.src = imageSrc;
    }, [imageSrc]);

    const drawCanvas = (img, imgWidth, imgHeight, currentCrop) => {
        const canvas = canvasRef.current;
        if (!canvas || !img) return;

        const ctx = canvas.getContext('2d');
        canvas.width = imgWidth;
        canvas.height = imgHeight;

        ctx.drawImage(img, 0, 0, imgWidth, imgHeight);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, imgWidth, imgHeight);

        ctx.clearRect(currentCrop.x, currentCrop.y, currentCrop.width, currentCrop.height);
        ctx.drawImage(
            img,
            (currentCrop.x / imgWidth) * img.width,
            (currentCrop.y / imgHeight) * img.height,
            (currentCrop.width / imgWidth) * img.width,
            (currentCrop.height / imgHeight) * img.height,
            currentCrop.x,
            currentCrop.y,
            currentCrop.width,
            currentCrop.height
        );

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.strokeRect(currentCrop.x, currentCrop.y, currentCrop.width, currentCrop.height);

        const handleSize = 20;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;

        const corners = [
            { x: currentCrop.x, y: currentCrop.y },
            { x: currentCrop.x + currentCrop.width, y: currentCrop.y },
            { x: currentCrop.x, y: currentCrop.y + currentCrop.height },
            { x: currentCrop.x + currentCrop.width, y: currentCrop.y + currentCrop.height }
        ];

        corners.forEach(corner => {
            ctx.fillRect(corner.x - handleSize / 2, corner.y - handleSize / 2, handleSize, handleSize);
            ctx.strokeRect(corner.x - handleSize / 2, corner.y - handleSize / 2, handleSize, handleSize);
        });

        const edgeHandles = [
            { x: currentCrop.x + currentCrop.width / 2, y: currentCrop.y },
            { x: currentCrop.x + currentCrop.width / 2, y: currentCrop.y + currentCrop.height },
            { x: currentCrop.x, y: currentCrop.y + currentCrop.height / 2 },
            { x: currentCrop.x + currentCrop.width, y: currentCrop.y + currentCrop.height / 2 }
        ];

        edgeHandles.forEach(handle => {
            ctx.fillRect(handle.x - handleSize / 2, handle.y - handleSize / 2, handleSize, handleSize);
            ctx.strokeRect(handle.x - handleSize / 2, handle.y - handleSize / 2, handleSize, handleSize);
        });
    };

    const getHandleAtPosition = (x, y) => {
        const handleSize = 20;
        const threshold = handleSize;

        const corners = [
            { name: 'top-left', x: crop.x, y: crop.y },
            { name: 'top-right', x: crop.x + crop.width, y: crop.y },
            { name: 'bottom-left', x: crop.x, y: crop.y + crop.height },
            { name: 'bottom-right', x: crop.x + crop.width, y: crop.y + crop.height }
        ];

        for (const corner of corners) {
            if (Math.abs(x - corner.x) < threshold && Math.abs(y - corner.y) < threshold) {
                return corner.name;
            }
        }

        if (Math.abs(x - (crop.x + crop.width / 2)) < threshold && Math.abs(y - crop.y) < threshold) return 'top';
        if (Math.abs(x - (crop.x + crop.width / 2)) < threshold && Math.abs(y - (crop.y + crop.height)) < threshold) return 'bottom';
        if (Math.abs(x - crop.x) < threshold && Math.abs(y - (crop.y + crop.height / 2)) < threshold) return 'left';
        if (Math.abs(x - (crop.x + crop.width)) < threshold && Math.abs(y - (crop.y + crop.height / 2)) < threshold) return 'right';

        return null;
    };

    const getCursorForHandle = (handle) => {
        const cursors = {
            'top-left': 'nwse-resize', 'top-right': 'nesw-resize',
            'bottom-left': 'nesw-resize', 'bottom-right': 'nwse-resize',
            'top': 'ns-resize', 'bottom': 'ns-resize',
            'left': 'ew-resize', 'right': 'ew-resize'
        };
        return cursors[handle] || 'move';
    };

    const handleMouseDown = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const handle = getHandleAtPosition(x, y);

        if (handle) {
            setIsResizing(true);
            setResizeHandle(handle);
            setDragStart({ x, y, crop: { ...crop } });
        } else if (x >= crop.x && x <= crop.x + crop.width && y >= crop.y && y <= crop.y + crop.height) {
            setIsDragging(true);
            setDragStart({ x: x - crop.x, y: y - crop.y });
        }
    };

    const handleMouseMove = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (isResizing && resizeHandle) {
            const dx = x - dragStart.x;
            const dy = y - dragStart.y;
            let newCrop = { ...dragStart.crop };

            if (resizeHandle === 'bottom-right') {
                const delta = Math.max(dx, dy);
                newCrop.width = Math.max(50, dragStart.crop.width + delta);
                newCrop.height = newCrop.width;
            } else if (resizeHandle === 'bottom-left') {
                const delta = Math.max(-dx, dy);
                newCrop.width = Math.max(50, dragStart.crop.width + delta);
                newCrop.height = newCrop.width;
                newCrop.x = dragStart.crop.x - (newCrop.width - dragStart.crop.width);
            } else if (resizeHandle === 'top-right') {
                const delta = Math.max(dx, -dy);
                newCrop.width = Math.max(50, dragStart.crop.width + delta);
                newCrop.height = newCrop.width;
                newCrop.y = dragStart.crop.y - (newCrop.height - dragStart.crop.height);
            } else if (resizeHandle === 'top-left') {
                const delta = Math.max(-dx, -dy);
                newCrop.width = Math.max(50, dragStart.crop.width + delta);
                newCrop.height = newCrop.width;
                newCrop.x = dragStart.crop.x - (newCrop.width - dragStart.crop.width);
                newCrop.y = dragStart.crop.y - (newCrop.height - dragStart.crop.height);
            } else if (resizeHandle === 'right') {
                newCrop.width = Math.max(50, dragStart.crop.width + dx);
                newCrop.height = newCrop.width;
                newCrop.y = dragStart.crop.y + (dragStart.crop.height - newCrop.height) / 2;
            } else if (resizeHandle === 'left') {
                newCrop.width = Math.max(50, dragStart.crop.width - dx);
                newCrop.height = newCrop.width;
                newCrop.x = dragStart.crop.x + dragStart.crop.width - newCrop.width;
                newCrop.y = dragStart.crop.y + (dragStart.crop.height - newCrop.height) / 2;
            } else if (resizeHandle === 'bottom') {
                newCrop.height = Math.max(50, dragStart.crop.height + dy);
                newCrop.width = newCrop.height;
                newCrop.x = dragStart.crop.x + (dragStart.crop.width - newCrop.width) / 2;
            } else if (resizeHandle === 'top') {
                newCrop.height = Math.max(50, dragStart.crop.height - dy);
                newCrop.width = newCrop.height;
                newCrop.y = dragStart.crop.y + dragStart.crop.height - newCrop.height;
                newCrop.x = dragStart.crop.x + (dragStart.crop.width - newCrop.width) / 2;
            }

            if (newCrop.x < 0) { newCrop.width += newCrop.x; newCrop.height = newCrop.width; newCrop.x = 0; }
            if (newCrop.y < 0) { newCrop.height += newCrop.y; newCrop.width = newCrop.height; newCrop.y = 0; }
            if (newCrop.x + newCrop.width > imageSize.width) { newCrop.width = imageSize.width - newCrop.x; newCrop.height = newCrop.width; }
            if (newCrop.y + newCrop.height > imageSize.height) { newCrop.height = imageSize.height - newCrop.y; newCrop.width = newCrop.height; }

            setCrop(newCrop);
            drawCanvas(imageRef.current, imageSize.width, imageSize.height, newCrop);
        } else if (isDragging) {
            let newX = Math.max(0, Math.min(x - dragStart.x, imageSize.width - crop.width));
            let newY = Math.max(0, Math.min(y - dragStart.y, imageSize.height - crop.height));

            const newCrop = { ...crop, x: newX, y: newY };
            setCrop(newCrop);
            drawCanvas(imageRef.current, imageSize.width, imageSize.height, newCrop);
        } else {
            const handle = getHandleAtPosition(x, y);
            if (handle) {
                canvas.style.cursor = getCursorForHandle(handle);
            } else if (x >= crop.x && x <= crop.x + crop.width && y >= crop.y && y <= crop.y + crop.height) {
                canvas.style.cursor = 'move';
            } else {
                canvas.style.cursor = 'default';
            }
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setIsResizing(false);
        setResizeHandle(null);
    };

    const handleCrop = () => {
        console.log('handleCrop called');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const outputSize = 300;

        canvas.width = outputSize;
        canvas.height = outputSize;

        const img = imageRef.current;
        if (!img) {
            console.error('No image reference');
            return;
        }

        const scaleX = img.width / imageSize.width;
        const scaleY = img.height / imageSize.height;

        console.log('Cropping with:', { crop, scaleX, scaleY });

        ctx.drawImage(
            img,
            crop.x * scaleX,
            crop.y * scaleY,
            crop.width * scaleX,
            crop.height * scaleY,
            0,
            0,
            outputSize,
            outputSize
        );

        try {
            const croppedImage = canvas.toDataURL('image/jpeg', 0.95);
            console.log('Cropped image created, length:', croppedImage.length);
            onCropComplete(croppedImage);
        } catch (error) {
            console.error('Error creating cropped image:', error);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
                <div className="p-6">
                    <h2 className="text-2xl font-bold text-slate-800 mb-4">Prit Foton</h2>

                    <div className="mb-4 flex justify-center bg-slate-100 rounded-lg p-4">
                        <canvas
                            ref={canvasRef}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                            className="max-w-full"
                            style={{ maxHeight: '400px' }}
                        />
                    </div>

                    <div className="mb-6 text-center">
                        <p className="text-sm text-slate-600">
                            💡 <strong>Lëviz</strong> kutinë për të zgjedhur zonën • <strong>Tërhiq këndet</strong> për të ndryshuar madhësinë
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={handleCrop}
                            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                        >
                            ✓ Ruaj Prerjen
                        </button>
                        <button
                            onClick={onCancel}
                            className="flex-1 px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-semibold"
                        >
                            ✕ Anulo
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageCropper;
