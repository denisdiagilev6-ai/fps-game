import { Network } from './Network.js';
import { Player } from './Player.js';
import { World } from './World.js';
import { UI } from './UI.js';
import { Weapon } from './Weapon.js';

export class Game {
    constructor(playerName) {
        this.playerName = playerName;
        this.players = new Map();
        this.localPlayer = null;
        this.bullets = new Map();
        
        // Three.js setup
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('game-screen').appendChild(this.renderer.domElement);
        
        // Controls
        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            jump: false,
            sprint: false
        };
        this.mouse = { x: 0, y: 0, locked: false };
        this.rotation = { x: 0, y: 0 };
        
        // Modules
        this.network = new Network(this);
        this.world = new World(this);
        this.ui = new UI(this);
        this.weapon = new Weapon(this);
        
        this.setupEventListeners();
        this.lastTime = performance.now();
    }
    
    start() {
        this.network.connect();
        this.animate();
    }
    
    setupEventListeners() {
        // Keyboard
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        // Mouse
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('mousedown', (e) => this.onMouseDown(e));
        document.addEventListener('mouseup', (e) => this.onMouseUp(e));
        document.addEventListener('wheel', (e) => this.onWheel(e));
        
        // Pointer lock
        this.renderer.domElement.addEventListener('click', () => {
            if (!this.ui.chatOpen) {
                this.renderer.domElement.requestPointerLock();
            }
        });
        
        document.addEventListener('pointerlockchange', () => {
            this.mouse.locked = document.pointerLockElement === this.renderer.domElement;
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    onKeyDown(e) {
        if (this.ui.chatOpen) {
            if (e.key === 'Escape') {
                this.ui.closeChat();
            }
            return;
        }
        
        switch(e.code) {
            case 'KeyW': this.keys.forward = true; break;
            case 'KeyS': this.keys.backward = true; break;
            case 'KeyA': this.keys.left = true; break;
            case 'KeyD': this.keys.right = true; break;
            case 'Space': this.keys.jump = true; break;
            case 'ShiftLeft': this.keys.sprint = true; break;
            case 'KeyR': this.network.reload(); break;
            case 'KeyT': 
                e.preventDefault();
                this.ui.openChat();
                break;
            case 'Tab':
                e.preventDefault();
                this.ui.showScoreboard(true);
                break;
            case 'Escape':
                document.exitPointerLock();
                break;
            case 'Digit1': this.network.switchWeapon(0); break;
            case 'Digit2': this.network.switchWeapon(1); break;
            case 'Digit3': this.network.switchWeapon(2); break;
            case 'Digit4': this.network.switchWeapon(3); break;
            case 'Digit5': this.network.switchWeapon(4); break;
        }
    }
    
    onKeyUp(e) {
        switch(e.code) {
            case 'KeyW': this.keys.forward = false; break;
            case 'KeyS': this.keys.backward = false; break;
            case 'KeyA': this.keys.left = false; break;
            case 'KeyD': this.keys.right = false; break;
            case 'Space': this.keys.jump = false; break;
            case 'ShiftLeft': this.keys.sprint = false; break;
            case 'Tab': this.ui.showScoreboard(false); break;
        }
    }
    
    onMouseMove(e) {
        if (!this.mouse.locked) return;
        
        const sensitivity = 0.002;
        this.rotation.y -= e.movementX * sensitivity;
        this.rotation.x -= e.movementY * sensitivity;
        
        // Clamp vertical rotation
        this.rotation.x = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.rotation.x));
    }
    
    onMouseDown(e) {
        if (!this.mouse.locked || this.ui.chatOpen) return;
        
        if (e.button === 0) {
            this.weapon.startShooting();
        }
    }
    
    onMouseUp(e) {
        if (e.button === 0) {
            this.weapon.stopShooting();
        }
    }
    
    onWheel(e) {
        // Cycle weapons
        if (this.localPlayer) {
            let newWeapon = this.localPlayer.currentWeapon + (e.deltaY > 0 ? 1 : -1);
            if (newWeapon < 0) newWeapon = 4;
            if (newWeapon > 4) newWeapon = 0;
            this.network.switchWeapon(newWeapon);
        }
    }
    
    initPlayer(data) {
    console.log('Initializing player:', data);
    
    this.localPlayer = {
        id: data.id,
        ...data.player,
        mesh: null
    };
    
    // Setup camera position
    this.camera.position.set(
        data.player.position.x,
        data.player.position.y + 1.5,
        data.player.position.z
    );
    
    this.world.setObstacles(data.obstacles);
    this.ui.updateScores(data.scores);
    this.ui.updateHealth(this.localPlayer.health);
    this.ui.updateAmmo(
        this.localPlayer.weapons[this.localPlayer.currentWeapon].ammo,
        this.localPlayer.weapons[this.localPlayer.currentWeapon].reserveAmmo
    );
    
    // Add other players
    console.log('Other players:', data.players);
    for (const [id, playerData] of Object.entries(data.players)) {
        if (id !== this.localPlayer.id) {
            console.log('Adding player:', id, playerData);
            this.addPlayer(id, playerData);
        }
    }
}
    
    addPlayer(id, data) {
    console.log('Creating player model for:', id, data);
    const player = new Player(this, id, data);
    this.players.set(id, player);
    console.log('Player added successfully:', id);
}
    
    removePlayer(id) {
        const player = this.players.get(id);
        if (player) {
            player.destroy();
            this.players.delete(id);
        }
    }
    
    updateGameState(state) {
    // Update players
    for (const [id, data] of Object.entries(state.players)) {
        if (id === this.localPlayer?.id) {
            // Update local player from server
            if (!this.localPlayer.isDead) {
                this.localPlayer.position = data.position;
                this.localPlayer.health = data.health;
            }
            this.localPlayer.isDead = data.isDead;
            
            // Обновляем оружие от первого лица
            if (data.currentWeapon !== undefined && this.localPlayer.currentWeapon !== data.currentWeapon) {
                this.localPlayer.currentWeapon = data.currentWeapon;
                this.weapon.switchWeapon(data.currentWeapon);
            }
        } else {
            const player = this.players.get(id);
            if (player) {
                player.updateFromServer(data);
            }
        }
    }
    
    // Update UI
    if (this.localPlayer) {
        this.ui.updateHealth(this.localPlayer.health);
    }
}
    
    addBullet(data) {
        const geometry = new THREE.SphereGeometry(0.05, 8, 8);
        const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        const bullet = new THREE.Mesh(geometry, material);
        
        bullet.position.set(data.position.x, data.position.y, data.position.z);
        bullet.userData = {
            direction: data.direction,
            speed: 200
        };
        
        // Add tracer effect
        const tracerGeometry = new THREE.CylinderGeometry(0.01, 0.01, 2, 8);
        const tracerMaterial = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.7 });
        const tracer = new THREE.Mesh(tracerGeometry, tracerMaterial);
        tracer.rotation.x = Math.PI / 2;
        bullet.add(tracer);
        
        this.scene.add(bullet);
        this.bullets.set(data.id, bullet);
        
        // Remove after 2 seconds
        setTimeout(() => {
            this.scene.remove(bullet);
            this.bullets.delete(data.id);
        }, 2000);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const now = performance.now();
        const delta = (now - this.lastTime) / 1000;
        this.lastTime = now;
        
        this.update(delta);
        this.render();
    }
    
    update(delta) {
    if (!this.localPlayer || this.localPlayer.isDead) return;
    
    // ===== АНИМАЦИЯ КАМЕРЫ ПРИ ХОДЬБЕ =====
    const isMoving = this.keys.forward || this.keys.backward || 
                     this.keys.left || this.keys.right;
    
    if (!this.cameraAnimation) {
        this.cameraAnimation = { bob: 0, targetBob: 0 };
    }
    
    if (isMoving) {
        const bobSpeed = this.keys.sprint ? 16 : 12;
        const bobAmount = this.keys.sprint ? 0.08 : 0.05;
        
        this.cameraAnimation.bob += delta * bobSpeed;
        this.cameraAnimation.targetBob = Math.sin(this.cameraAnimation.bob) * bobAmount;
    } else {
        this.cameraAnimation.targetBob *= 0.9;
        this.cameraAnimation.bob *= 0.95;
    }
    
    // ===== ОБНОВЛЕНИЕ КАМЕРЫ =====
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.rotation.y;
    this.camera.rotation.x = this.rotation.x;
    
    // Плавное восстановление после отдачи
    // (отдача добавляется в Weapon.js)
    
    // ===== CLIENT-SIDE PREDICTION =====
    if (isMoving) {
        const speed = (this.keys.sprint ? 25 : 15) * delta;
        const yaw = this.rotation.y;
        
        let moveX = 0;
        let moveZ = 0;
        
        if (this.keys.forward) {
            moveX -= Math.sin(yaw);
            moveZ -= Math.cos(yaw);
        }
        if (this.keys.backward) {
            moveX += Math.sin(yaw);
            moveZ += Math.cos(yaw);
        }
        if (this.keys.left) {
            moveX -= Math.cos(yaw);
            moveZ += Math.sin(yaw);
        }
        if (this.keys.right) {
            moveX += Math.cos(yaw);
            moveZ -= Math.sin(yaw);
        }
        
        const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
        if (length > 0) {
            moveX = (moveX / length) * speed;
            moveZ = (moveZ / length) * speed;
        }
        
        this.localPlayer.position.x += moveX;
        this.localPlayer.position.z += moveZ;
    }
    
    // ===== ОТПРАВКА INPUT НА СЕРВЕР =====
    this.network.sendInput({
        forward: this.keys.forward,
        backward: this.keys.backward,
        left: this.keys.left,
        right: this.keys.right,
        jump: this.keys.jump,
        sprint: this.keys.sprint,
        rotation: this.rotation.y,
        pitch: this.rotation.x
    });
    
    // ===== ПОЗИЦИЯ КАМЕРЫ =====
    this.camera.position.set(
        this.localPlayer.position.x,
        this.localPlayer.position.y + 1.5 + this.cameraAnimation.targetBob,
        this.localPlayer.position.z
    );
    
    // ===== ОБНОВЛЕНИЕ ПУЛ =====
    this.bullets.forEach((bullet, id) => {
        const dir = bullet.userData.direction;
        const speed = bullet.userData.speed * delta;
        bullet.position.x += dir.x * speed;
        bullet.position.y += dir.y * speed;
        bullet.position.z += dir.z * speed;
    });
    
    // ===== ОБНОВЛЕНИЕ ОРУЖИЯ =====
    this.weapon.update(delta);
    
    // ===== ОБНОВЛЕНИЕ ДРУГИХ ИГРОКОВ =====
    this.players.forEach(player => player.update(delta));
    
    // ===== ОБНОВЛЕНИЕ МИНИКАРТЫ =====
    this.ui.updateMinimap();
}
    render() {
        this.renderer.render(this.scene, this.camera);
    }
}