import React, { useRef, useEffect, useState } from 'react';

function Whiteboard({ socket, roomId }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    
    // Canvas Line Styles
    context.strokeStyle = "black";
    context.lineWidth = 3;
    context.lineCap = "round";

    // Socket valiya matha user-oda drawing inputs-ah receive panna listener
    socket.on("draw-line", (data) => {
      const { x1, y1, x2, y2 } = data;
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
      context.closePath();
    });

    return () => socket.off("draw-line");
  }, [socket]);

  // Mouse absolute position coordinate track elements
  let lastX = 0;
  let lastY = 0;

  const startDrawing = (e) => {
    setIsDrawing(true);
    const rect = canvasRef.current.getBoundingClientRect();
    lastX = e.clientX - rect.left;
    lastY = e.clientY - rect.top;
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    // Local screen-la direct line draw rendering
    context.beginPath();
    context.moveTo(lastX, lastY);
    context.lineTo(currentX, currentY);
    context.stroke();
    context.closePath();

    // Data-ah Socket valiya real-time backend loop processing parameter setup path loop emit
    socket.emit("drawing-data", {
      roomId,
      x1: lastX,
      y1: lastY,
      x2: currentX,
      y2: currentY
    });

    lastX = currentX;
    lastY = currentY;
  };

  const stopDrawing = () => setIsDrawing(false);

  return (
    <div style={{ marginTop: '20px' }}>
      <h3>Collaborative Whiteboard</h3>
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        style={{ border: '2px solid #333', backgroundColor: '#fff', cursor: 'crosshair', borderRadius: '8px' }}
      />
    </div>
  );
}

export default Whiteboard;