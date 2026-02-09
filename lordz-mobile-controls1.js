// Lordz.io Mobile Controls Script
// ใช้งาน: รัน script นี้ใน Console ของเบราว์เซอร์มือถือ

(function() {
    'use strict';

    // ตรวจสอบว่าเป็นอุปกรณ์มือถือหรือไม่
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (!isMobile) {
        console.log("This script is designed for mobile devices");
    }

    // CSS สำหรับ Mobile Controls
    const style = document.createElement('style');
    style.textContent = `
        .mobile-controls {
            position: fixed;
            z-index: 9999;
            pointer-events: none;
        }
        
        .mobile-controls * {
            pointer-events: auto;
        }

        /* Joystick Container */
        #mobile-joystick {
            position: fixed;
            bottom: 80px;
            left: 80px;
            width: 120px;
            height: 120px;
            background: rgba(255, 255, 255, 0.15);
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            touch-action: none;
            user-select: none;
        }

        /* Joystick Thumb */
        #mobile-joystick-thumb {
            position: absolute;
            width: 50px;
            height: 50px;
            background: rgba(255, 255, 255, 0.6);
            border: 2px solid rgba(255, 255, 255, 0.8);
            border-radius: 50%;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            transition: all 0.1s ease;
            box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        }

        /* Action Buttons Container */
        #mobile-actions {
            position: fixed;
            bottom: 60px;
            right: 20px;
            display: flex;
            flex-direction: column;
            gap: 12px;
            align-items: flex-end;
        }

        /* Individual Action Button */
        .action-btn {
            width: 60px;
            height: 60px;
            background: rgba(80, 150, 255, 0.7);
            border: 2px solid rgba(255, 255, 255, 0.5);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: bold;
            color: white;
            text-shadow: 0 1px 3px rgba(0,0,0,0.5);
            touch-action: none;
            user-select: none;
            box-shadow: 0 3px 10px rgba(0,0,0,0.4);
        }

        .action-btn:active {
            background: rgba(80, 150, 255, 0.9);
            transform: scale(0.95);
        }

        .action-btn.building {
            background: rgba(255, 165, 0, 0.7);
        }

        .action-btn.building:active {
            background: rgba(255, 165, 0, 0.9);
        }

        /* Building Menu */
        #building-menu {
            position: fixed;
            bottom: 140px;
            right: 20px;
            display: none;
            flex-direction: column;
            gap: 8px;
            background: rgba(0, 0, 0, 0.7);
            padding: 10px;
            border-radius: 10px;
        }

        #building-menu.active {
            display: flex;
        }

        .building-btn {
            width: 50px;
            height: 50px;
            background: rgba(255, 165, 0, 0.8);
            border: 2px solid rgba(255, 255, 255, 0.5);
            border-radius: 8px;
            font-size: 11px;
            font-weight: bold;
            color: white;
            text-align: center;
            padding: 2px;
            touch-action: none;
            user-select: none;
        }

        .building-btn:active {
            background: rgba(255, 165, 0, 1);
        }
    `;
    document.head.appendChild(style);

    // สร้าง HTML Elements
    const controlsHTML = `
        <!-- Joystick -->
        <div id="mobile-joystick" class="mobile-controls">
            <div id="mobile-joystick-thumb"></div>
        </div>

        <!-- Action Buttons -->
        <div id="mobile-actions" class="mobile-controls">
            <button class="action-btn" id="btn-space" title="Space">⚔️</button>
            <button class="action-btn" id="btn-q" title="Q Skill">Q</button>
            <button class="action-btn" id="btn-e" title="E Skill">E</button>
            <button class="action-btn building" id="btn-build" title="Building">🏰</button>
        </div>

        <!-- Building Menu -->
        <div id="building-menu" class="mobile-controls">
            <button class="building-btn" data-key="1">Tower<br>1</button>
            <button class="building-btn" data-key="2">Barracks<br>2</button>
            <button class="building-btn" data-key="3">Mage<br>3</button>
            <button class="building-btn" data-key="4">Dragon<br>4</button>
        </div>
    `;

    // เพิ่ม controls เข้าไปใน body
    const container = document.createElement('div');
    container.innerHTML = controlsHTML;
    document.body.appendChild(container);

    // ตัวแปรสำหรับ Joystick
    let joystickActive = false;
    let joystickCenter = { x: 0, y: 0 };
    let currentMousePos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    // Elements
    const joystick = document.getElementById('mobile-joystick');
    const joystickThumb = document.getElementById('mobile-joystick-thumb');
    const buildingMenu = document.getElementById('building-menu');
    const btnBuild = document.getElementById('btn-build');

    // ฟังก์ชันจำลองการกดปุ่ม
    function simulateKeyPress(key, type = 'keydown') {
        const event = new KeyboardEvent(type, {
            key: key,
            code: key.length === 1 ? `Key${key.toUpperCase()}` : key,
            keyCode: key.charCodeAt(0),
            which: key.charCodeAt(0),
            bubbles: true,
            cancelable: true
        });
        document.dispatchEvent(event);
    }

    // ฟังก์ชันจำลองการเคลื่อนที่เมาส์
    function simulateMouseMove(x, y) {
        currentMousePos = { x, y };
        const event = new MouseEvent('mousemove', {
            clientX: x,
            clientY: y,
            bubbles: true,
            cancelable: true
        });
        document.dispatchEvent(event);
    }

    // ฟังก์ชันจัดการ Joystick
    function handleJoystickStart(e) {
        e.preventDefault();
        joystickActive = true;
        
        const rect = joystick.getBoundingClientRect();
        joystickCenter = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };
    }

    function handleJoystickMove(e) {
        if (!joystickActive) return;
        e.preventDefault();

        const touch = e.touches[0];
        const rect = joystick.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // คำนวณระยะห่างจากจุดกลาง
        let deltaX = touch.clientX - centerX;
        let deltaY = touch.clientY - centerY;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const maxDistance = 35;

        // จำกัดระยะการเคลื่อนที่
        if (distance > maxDistance) {
            const angle = Math.atan2(deltaY, deltaX);
            deltaX = Math.cos(angle) * maxDistance;
            deltaY = Math.sin(angle) * maxDistance;
        }

        // อัพเดทตำแหน่ง thumb
        joystickThumb.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px))`;

        // คำนวณตำแหน่งเมาส์บนหน้าจอ
        const screenCenterX = window.innerWidth / 2;
        const screenCenterY = window.innerHeight / 2;
        const sensitivity = 5; // ความไวในการเคลื่อนที่

        const targetX = screenCenterX + (deltaX * sensitivity);
        const targetY = screenCenterY + (deltaY * sensitivity);

        simulateMouseMove(targetX, targetY);
    }

    function handleJoystickEnd(e) {
        e.preventDefault();
        joystickActive = false;
        joystickThumb.style.transform = 'translate(-50%, -50%)';
    }

    // Event Listeners สำหรับ Joystick
    joystick.addEventListener('touchstart', handleJoystickStart);
    joystick.addEventListener('touchmove', handleJoystickMove);
    joystick.addEventListener('touchend', handleJoystickEnd);

    // Action Buttons
    document.getElementById('btn-space').addEventListener('touchstart', (e) => {
        e.preventDefault();
        simulateKeyPress(' ', 'keydown');
    });
    document.getElementById('btn-space').addEventListener('touchend', (e) => {
        e.preventDefault();
        simulateKeyPress(' ', 'keyup');
    });

    document.getElementById('btn-q').addEventListener('touchstart', (e) => {
        e.preventDefault();
        simulateKeyPress('q', 'keydown');
    });
    document.getElementById('btn-q').addEventListener('touchend', (e) => {
        e.preventDefault();
        simulateKeyPress('q', 'keyup');
    });

    document.getElementById('btn-e').addEventListener('touchstart', (e) => {
        e.preventDefault();
        simulateKeyPress('e', 'keydown');
    });
    document.getElementById('btn-e').addEventListener('touchend', (e) => {
        e.preventDefault();
        simulateKeyPress('e', 'keyup');
    });

    // Building Menu Toggle
    btnBuild.addEventListener('touchstart', (e) => {
        e.preventDefault();
        buildingMenu.classList.toggle('active');
    });

    // Building Buttons
    document.querySelectorAll('.building-btn').forEach(btn => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const key = btn.getAttribute('data-key');
            simulateKeyPress(key, 'keydown');
            setTimeout(() => simulateKeyPress(key, 'keyup'), 100);
            buildingMenu.classList.remove('active');
        });
    });

    // ป้องกันการ zoom เมื่อ double tap
    document.addEventListener('touchstart', function(e) {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });

    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(e) {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, false);

    console.log('✅ Lordz.io Mobile Controls loaded successfully!');
    console.log('📱 Controls:');
    console.log('  - Joystick (ซ้ายล่าง): เคลื่อนที่');
    console.log('  - ⚔️: Space - โจมตี');
    console.log('  - Q: ทักษะ Q');
    console.log('  - E: ทักษะ E');
    console.log('  - 🏰: เปิดเมนูสร้างอาคาร');

})();
