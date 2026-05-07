import { useEffect, useRef, useState } from 'react';

// Global variables as requested by the requirements
let ball: { x: number; y: number; radius: number; color: string } = {
  x: 50,
  y: 0, // Will be set to canvas.height - 20
  radius: 10,
  color: 'red',
};

let target: { x: number; y: number; width: number; height: number; color: string } = {
  x: 0,
  y: 0,
  width: 40,
  height: 40,
  color: 'rgb(0, 128, 0)',
};

let power = 0;
const maxPower = 25;
const gravity = 0.5;
let isCharging = false;
let score = 0;
let velocityX = 0;
let velocityY = 0;
let isMoving = false;

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const chargeIntervalRef = useRef<any>(null);
  const [currentScore, setCurrentScore] = useState(0);

  // Helper to handle mouse position relative to canvas
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initialize ball position
    ball.y = canvas.height - 20;

    // Initial target position
    moveTarget();

    function moveTarget() {
      // x: 150 to canvas.width/2 - 100
      // canvas.width is 600, so half is 300. Range: [150, 200]
      const minX = 150;
      const maxX = (canvas!.width / 2) - 100;
      target.x = Math.random() * (maxX - minX) + minX;

      // y: 50 to canvas.height - 150
      // canvas.height is 400. Range: [50, 250]
      const minY = 50;
      const maxY = canvas!.height - 150;
      target.y = Math.random() * (maxY - minY) + minY;
    }

    function resetBall() {
      ball.x = 50;
      ball.y = canvas!.height - 20;
      velocityX = 0;
      velocityY = 0;
      isMoving = false;
      power = 0;
      isCharging = false;
    }

    function drawBall() {
      ctx!.beginPath();
      ctx!.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx!.fillStyle = ball.color;
      ctx!.fill();
      ctx!.closePath();
    }

    function drawTarget() {
      ctx!.fillStyle = target.color;
      ctx!.fillRect(target.x, target.y, target.width, target.height);
    }

    function drawPowerBar() {
      if (isCharging) {
        ctx!.fillStyle = 'blue';
        // Power is 0-25. Let's make the bar visible.
        // Requirement: width changes based on power/maxPower ratio.
        // Let's say max width is 100px.
        const width = (power / maxPower) * 100;
        ctx!.fillRect(10, 10, width, 20);
        
        // Optional: Draw border for power bar
        ctx!.strokeStyle = 'black';
        ctx!.strokeRect(10, 10, 100, 20);
      }
    }

    function drawAimingLine() {
      // Only draw aiming line when not moving
      if (!isMoving) {
        const dx = mousePos.current.x - ball.x;
        const dy = mousePos.current.y - ball.y;
        // In canvas, y increases downwards.
        // If we aim up-right, dx > 0, dy < 0.
        // atan2(dy, dx) gives angle in radians.
        const angle = Math.atan2(dy, dx);

        // Draw dashed line
        ctx!.beginPath();
        ctx!.setLineDash([5, 5]); // 5px interval
        ctx!.moveTo(ball.x, ball.y);
        // Draw line towards mouse pointer, length 100px for visual
        const lineLen = 100;
        ctx!.lineTo(ball.x + Math.cos(angle) * lineLen, ball.y + Math.sin(angle) * lineLen);
        ctx!.strokeStyle = 'black';
        ctx!.stroke();
        ctx!.setLineDash([]); // Reset dash
        ctx!.closePath();

        // Draw angle arc
        ctx!.beginPath();
        // Draw a small arc
        ctx!.arc(ball.x, ball.y, 30, 0, angle, dy < 0); 
        ctx!.strokeStyle = 'red';
        ctx!.stroke();
        ctx!.closePath();

        // Display angle text
        // Convert to degrees for display. 0 is right, -90 is up.
        // Normalizing: -90 (up) to 90 (down)?
        const degrees = Math.round(angle * (180 / Math.PI));
        ctx!.font = '12px Arial';
        ctx!.fillStyle = 'black';
        ctx!.fillText(`${degrees}°`, ball.x + 40, ball.y - 10);
      }
    }

    function updateBall() {
      if (isMoving) {
        velocityY += gravity;
        ball.x += velocityX;
        ball.y += velocityY;

        // Check collision with target
        // Target is a rectangle. Ball is a circle (treat as point for simple logic or bounding box?)
        // Requirement says "ball hits target area". Let's use simple rectangle overlap or center point check.
        // "Little ball hits basket area" implies overlap.
        // Let's use circle-rectangle collision or just bounding box.
        // Simple bounding box for ball:
        const ballLeft = ball.x - ball.radius;
        const ballRight = ball.x + ball.radius;
        const ballTop = ball.y - ball.radius;
        const ballBottom = ball.y + ball.radius;

        if (
          ballRight > target.x &&
          ballLeft < target.x + target.width &&
          ballBottom > target.y &&
          ballTop < target.y + target.height
        ) {
          // Hit!
          score++;
          setCurrentScore(score); // Update React state
          resetBall();
          moveTarget();
        }

        // Check boundaries
        // "Ball exceeds boundary should reset position, no bounce"
        if (
          ball.x < 0 ||
          ball.x > canvas!.width ||
          ball.y > canvas!.height
        ) {
          resetBall();
        }
      }
    }

    function gameLoop() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawTarget();
      drawBall();
      drawAimingLine();
      drawPowerBar();
      updateBall();

      requestRef.current = requestAnimationFrame(gameLoop);
    }

    // Event Handlers
    const handleMouseDown = () => {
      if (isMoving) return;
      isCharging = true;
      power = 0;
      
      // Clear any existing interval just in case
      if (chargeIntervalRef.current) clearInterval(chargeIntervalRef.current);

      chargeIntervalRef.current = setInterval(() => {
        if (power < maxPower) {
          power += 0.8;
          if (power > maxPower) power = maxPower;
        }
      }, 50);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mousePos.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const handleMouseUp = () => {
      if (isCharging) {
        isCharging = false;
        if (chargeIntervalRef.current) {
          clearInterval(chargeIntervalRef.current);
          chargeIntervalRef.current = null;
        }

        // Launch ball
        // Calculate angle
        const dx = mousePos.current.x - ball.x;
        const dy = mousePos.current.y - ball.y;
        const angle = Math.atan2(dy, dx);

        // Velocity based on power
        // We need to scale power to velocity. 
        // Restore speed scaling to match gravity 0.5
        const speed = power; 
        
        velocityX = Math.cos(angle) * speed;
        velocityY = Math.sin(angle) * speed;
        isMoving = true;
      }
    };

    // Attach listeners
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp); // Use window to catch release outside

    // Start loop
    requestRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (chargeIntervalRef.current) clearInterval(chargeIntervalRef.current);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="bg-blue-600 text-white py-4 shadow-md w-full">
        <h1 className="text-2xl font-bold text-center">趣味投篮挑战</h1>
      </header>
      
      <main className="flex-grow flex flex-col items-center justify-center p-5 gap-4">
        <style>{`
          #gameCanvas {
            border: 2px solid #000;
            background-color: #f0f0f0;
          }
          #score {
            font-size: 24px;
            font-weight: bold;
          }
        `}</style>
        <div id="score" className="text-2xl font-bold">得分: {currentScore}</div>
      <canvas
        id="gameCanvas"
        ref={canvasRef}
        width={600}
        height={400}
        className="border-2 border-solid border-black bg-[#f0f0f0]"
      />
      
      <div className="mt-4 p-4 bg-gray-100 rounded-lg shadow-sm max-w-[600px] w-full">
        <h3 className="font-bold text-lg mb-2 text-gray-800">游戏操作说明：</h3>
        <ul className="list-disc list-inside text-gray-600 space-y-1">
          <li><span className="font-medium text-gray-800">蓄力：</span>按住鼠标左键（蓄力条显示当前力度）</li>
          <li><span className="font-medium text-gray-800">瞄准：</span>移动鼠标调整投射角度</li>
          <li><span className="font-medium text-gray-800">发射：</span>松开鼠标左键投出篮球</li>
        </ul>
      </div>
      </main>
    </div>
  );
}
