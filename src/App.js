import React, { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import Peer from 'simple-peer';

// Initiating global system connection interface reference hook
const socket = io.connect("http://localhost:5000");

// Sub-Component: Whiteboard module layout handling interface engine
function Whiteboard({ socket, roomId }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const lastX = useRef(0);
  const lastY = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    
    context.strokeStyle = "#2c3e50";
    context.lineWidth = 4;
    context.lineCap = "round";

    // Dynamic stream rendering pipeline capturing external draw coordinates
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

  const startDrawing = (e) => {
    setIsDrawing(true);
    const rect = canvasRef.current.getBoundingClientRect();
    lastX.current = e.clientX - rect.left;
    lastY.current = e.clientY - rect.top;
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    context.beginPath();
    context.moveTo(lastX.current, lastY.current);
    context.lineTo(currentX, currentY);
    context.stroke();
    context.closePath();

    // Emitting vector path metrics back to control architecture layout setup
    socket.emit("drawing-data", {
      roomId,
      x1: lastX.current,
      y1: lastY.current,
      x2: currentX,
      y2: currentY
    });

    lastX.current = currentX;
    lastY.current = currentY;
  };

  const stopDrawing = () => setIsDrawing(false);

  return (
    <div style={{ marginTop: '30px' }}>
      <h3 style={{ color: '#2c3e50' }}>Collaborative Whiteboard Canvas</h3>
      <canvas
        ref={canvasRef}
        width={700}
        height={400}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        style={{ border: '2px solid #2c3e50', backgroundColor: '#ffffff', cursor: 'crosshair', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
      />
    </div>
  );
}

// Main Controller Shell View Application Framework
function App() {
  const [myStream, setMyStream] = useState(null);
  const [peerStream, setPeerStream] = useState(null);
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);

  const myVideoRef = useRef();
  const peerVideoRef = useRef();
  const connectionRef = useRef();

  // Created explicit trigger engine function path layout logic flow 
  const startLocalHardwareStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setMyStream(stream);
      // Wait for React to switch visibility layouts, then force map stream references
      setTimeout(() => {
        if (myVideoRef.current) {
          myVideoRef.current.srcObject = stream;
        }
      }, 300);
    } catch (err) {
      console.error("Hardware runtime connection retry validation error: ", err);
    }
  };

  useEffect(() => {
    startLocalHardwareStream();
  }, []);

  const joinRoom = () => {
    if (roomId.trim() !== "") {
      setJoined(true);
      socket.emit("join-room", roomId, socket.id);
      
      // Secondary explicit check step to make sure the stream binds to the DOM video tag element context 
      setTimeout(() => {
        if (myVideoRef.current && myStream) {
          myVideoRef.current.srcObject = myStream;
        }
      }, 500);
    }
  };

  useEffect(() => {
    if (!myStream) return;

    // Listener: Executed when a secondary peer enters the synchronization loop
    socket.on("user-connected", (userId) => {
      const peer = new Peer({
        initiator: true,
        trickle: false,
        stream: myStream
      });

      peer.on("signal", (data) => {
        socket.emit("sending-signal", { userToSignal: userId, callerId: socket.id, signal: data });
      });

      peer.on("stream", (stream) => {
        setPeerStream(stream);
        if (peerVideoRef.current) {
          peerVideoRef.current.srcObject = stream;
        }
      });

      socket.on("signal-returned", (data) => {
        peer.signal(data.signal);
      });

      connectionRef.current = peer;
    });

    // Listener: Triggered when receiving inbound structural network connection requests
    socket.on("user-connected-signal", (data) => {
      const peer = new Peer({
        initiator: false,
        trickle: false,
        stream: myStream
      });

      peer.on("signal", (signalData) => {
        socket.emit("returning-signal", { signal: signalData, callerId: data.callerId });
      });

      peer.on("stream", (stream) => {
        setPeerStream(stream);
        if (peerVideoRef.current) {
          peerVideoRef.current.srcObject = stream;
        }
      });

      peer.signal(data.signal);
      connectionRef.current = peer;
    });

    // Cleanup reference nodes when a call participant breaks connectivity loop
    socket.on("user-disconnected", () => {
      setPeerStream(null);
      if (connectionRef.current) {
        connectionRef.current.destroy();
      }
    });

    return () => {
      socket.off("user-connected");
      socket.off("user-connected-signal");
      socket.off("signal-returned");
      socket.off("user-disconnected");
    };
  }, [myStream]);

  return (
    <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', textAlign: 'center', padding: '30px', backgroundColor: '#f5f6fa', minHeight: '100vh' }}>
      <h1 style={{ color: '#2c3e50', marginBottom: '10px' }}>Real-Time Workspace Node</h1>
      <p style={{ color: '#7f8c8d' }}>WebRTC Multi-Media Delivery & Vector Board Engine</p>
      
      {!joined ? (
        <div style={{ marginTop: '50px', backgroundColor: '#fff', padding: '40px', borderRadius: '12px', display: 'inline-block', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
          <h3 style={{ marginTop: 0, color: '#34495e' }}>Initialize or Access Meeting</h3>
          <input 
            type="text" 
            placeholder="Enter Room Reference Token ID" 
            value={roomId} 
            onChange={(e) => setRoomId(e.target.value)} 
            style={{ padding: '12px 20px', width: '280px', borderRadius: '8px', border: '1px solid #ccc', marginRight: '15px', fontSize: '14px' }}
          />
          <button onClick={joinRoom} style={{ padding: '12px 24px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>
            Establish Connection
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginTop: '30px', flexWrap: 'wrap' }}>
            <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#34495e' }}>Local Feed Stream</h4>
              <video ref={myVideoRef} autoPlay playsInline muted style={{ width: '360px', height: '270px', borderRadius: '8px', backgroundColor: '#2c3e50', transform: 'scaleX(-1)' }} />
            </div>
            <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#34495e' }}>Remote Participant Stream</h4>
              {peerStream ? (
                <video ref={peerVideoRef} autoPlay playsInline style={{ width: '360px', height: '270px', borderRadius: '8px', backgroundColor: '#2c3e50' }} />
              ) : (
                <div style={{ width: '360px', height: '270px', borderRadius: '8px', backgroundColor: '#2c3e50', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                  Awaiting Peer Interconnection Node...
                </div>
              )}
            </div>
          </div>
          
          {/* Whiteboard Synchronization Loop Component */}
          <Whiteboard socket={socket} roomId={roomId} />
        </>
      )}
    </div>
  );
}

export default App;