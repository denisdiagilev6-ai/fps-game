import { Models } from './Models.js';

export class Weapon {
    constructor(game) {
        this.game = game;
        this.isShooting = false;
        this.lastShot = 0;
        this.currentWeaponIndex = 0;
        
        this.weaponGroup = new THREE.Group();
        this.game.camera.add(this.weaponGroup);
        this.game.scene.add(this.game.camera);
        
        this.animations = {
            recoil: 0,
            reload: 0,
            isReloading: false,
            reloadPhase: 0,
            walkBob: 0,
            idleSway: 0,
            switchWeapon: 0,
            isSwitching: false,
            aimProgress: 0
        };
        
        // Конфиги оружия - АК вперёд и вниз
        this.weaponConfigs = {
            0: { // AK-74 - ПОЗИЦИЯ ИСПРАВЛЕНА
                position: { x: 0.25, y: -0.28, z: -0.52 },
                rotation: { x: 0, y: 0, z: 0 },
                scale: 2.4,
                recoilAmount: 0.04,
                recoilRotation: 0.03
            },
            1: { // SMG
                position: { x: 0.22, y: -0.2, z: -0.4 },
                rotation: { x: 0, y: 0, z: 0 },
                scale: 2.5,
                recoilAmount: 0.025,
                recoilRotation: 0.018
            },
            2: { // Sniper
                position: { x: 0.26, y: -0.26, z: -0.55 },
                rotation: { x: 0, y: 0, z: 0 },
                scale: 2.1,
                recoilAmount: 0.09,
                recoilRotation: 0.06
            },
            3: { // Shotgun
                position: { x: 0.26, y: -0.24, z: -0.5 },
                rotation: { x: 0, y: 0, z: 0 },
                scale: 2.3,
                recoilAmount: 0.07,
                recoilRotation: 0.05
            },
            4: { // Pistol
                position: { x: 0.16, y: -0.16, z: -0.4 },
                rotation: { x: 0, y: 0, z: 0 },
                scale: 2.8,
                recoilAmount: 0.025,
                recoilRotation: 0.03
            }
        };
        
        this.currentConfig = this.weaponConfigs[0];
        this.createWeaponView(0);
        
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    createWeaponView(weaponIndex) {
        while (this.weaponGroup.children.length > 0) {
            const child = this.weaponGroup.children[0];
            this.weaponGroup.remove(child);
            if (child.traverse) {
                child.traverse((obj) => {
                    if (obj.geometry) obj.geometry.dispose();
                    if (obj.material) obj.material.dispose();
                });
            }
        }
        
        let weapon;
        
        switch(weaponIndex) {
            case 0: weapon = Models.createAssaultRifle(); break;
            case 1: weapon = Models.createSMG(); break;
            case 2: weapon = Models.createSniperRifle(); break;
            case 3: weapon = Models.createShotgun(); break;
            case 4: weapon = Models.createPistol(); break;
            default: weapon = Models.createAssaultRifle();
        }
        
        this.currentConfig = this.weaponConfigs[weaponIndex] || this.weaponConfigs[0];
        
        const config = this.currentConfig;
        weapon.position.set(config.position.x, config.position.y, config.position.z);
        weapon.rotation.set(config.rotation.x, config.rotation.y, config.rotation.z);
        weapon.scale.set(config.scale, config.scale, config.scale);
        
        this.weaponGroup.add(weapon);
        this.weaponMesh = weapon;
        this.currentWeaponIndex = weaponIndex;
    }
    
    switchWeapon(weaponIndex) {
        if (weaponIndex === this.currentWeaponIndex || this.animations.isSwitching) {
            return;
        }
        
        this.animations.isSwitching = true;
        this.animations.switchWeapon = 1;
        this.nextWeaponIndex = weaponIndex;
    }
    
    startReload(reloadTime) {
        if (this.animations.isReloading) return;
        
        this.animations.isReloading = true;
        this.animations.reload = 0;
        this.animations.reloadDuration = reloadTime / 1000;
        this.animations.reloadPhase = 0;
        
        this.playReloadSound();
    }
    
    endReload() {
        this.animations.isReloading = false;
        this.animations.reload = 0;
        this.animations.reloadPhase = 0;
    }
    
    startShooting() {
        this.isShooting = true;
    }
    
    stopShooting() {
        this.isShooting = false;
    }
    
    update(delta) {
        if (!this.game.localPlayer || this.game.localPlayer.isDead) return;
        if (!this.weaponMesh || !this.currentConfig) return;
        
        const config = this.currentConfig;
        let offsetX = 0, offsetY = 0, offsetZ = 0;
        let rotX = 0, rotY = 0, rotZ = 0;
        
        // ===== АНИМАЦИЯ ХОДЬБЫ =====
        const isMoving = this.game.keys.forward || this.game.keys.backward || 
                         this.game.keys.left || this.game.keys.right;
        
        if (isMoving && !this.animations.isReloading) {
            const bobSpeed = this.game.keys.sprint ? 15 : 11;
            const bobAmount = this.game.keys.sprint ? 0.045 : 0.028;
            
            this.animations.walkBob += delta * bobSpeed;
            
            offsetY += Math.sin(this.animations.walkBob) * bobAmount;
            offsetX += Math.cos(this.animations.walkBob * 0.5) * bobAmount * 0.6;
            rotZ += Math.sin(this.animations.walkBob * 0.5) * 0.025;
        } else {
            this.animations.walkBob *= 0.92;
        }
        
        // ===== IDLE SWAY =====
        this.animations.idleSway += delta;
        offsetX += Math.sin(this.animations.idleSway * 1.3) * 0.004;
        offsetY += Math.cos(this.animations.idleSway * 0.9) * 0.003;
        rotZ += Math.sin(this.animations.idleSway * 0.6) * 0.006;
        
        // ===== ОТДАЧА =====
        if (this.animations.recoil > 0) {
            this.animations.recoil *= 0.82;
            
            offsetZ += this.animations.recoil * config.recoilAmount * 12;
            rotX -= this.animations.recoil * config.recoilRotation * 12;
            offsetY += this.animations.recoil * 0.025;
        }
        
        // ===== ПЕРЕЗАРЯДКА =====
        if (this.animations.isReloading) {
            this.animations.reload += delta;
            const progress = this.animations.reload / this.animations.reloadDuration;
            
            if (progress < 0.25) {
                const phase = progress / 0.25;
                offsetY -= phase * 0.18;
                rotX += phase * 0.5;
                rotZ -= phase * 0.15;
            } else if (progress < 0.5) {
                const phase = (progress - 0.25) / 0.25;
                offsetY -= 0.18;
                rotX += 0.5;
                rotZ -= 0.15;
                offsetX += Math.sin(phase * Math.PI) * 0.08;
                rotY += Math.sin(phase * Math.PI) * 0.1;
            } else if (progress < 0.75) {
                const phase = (progress - 0.5) / 0.25;
                offsetY -= 0.18;
                rotX += 0.5;
                rotZ -= 0.15;
                offsetX -= Math.sin(phase * Math.PI) * 0.05;
            } else if (progress < 1.0) {
                const phase = (progress - 0.75) / 0.25;
                offsetY -= 0.18 * (1 - phase);
                rotX += 0.5 * (1 - phase);
                rotZ -= 0.15 * (1 - phase);
            }
        }
        
        // ===== СМЕНА ОРУЖИЯ =====
        if (this.animations.isSwitching) {
            this.animations.switchWeapon -= delta * 3.5;
            
            if (this.animations.switchWeapon > 0.5) {
                const phase = (1 - this.animations.switchWeapon) * 2;
                offsetY -= phase * 0.45;
                rotX += phase * 0.6;
            } else if (this.animations.switchWeapon > 0) {
                if (this.animations.switchWeapon < 0.5 && this.nextWeaponIndex !== undefined) {
                    this.createWeaponView(this.nextWeaponIndex);
                    this.nextWeaponIndex = undefined;
                }
                
                const phase = this.animations.switchWeapon * 2;
                offsetY -= phase * 0.45;
                rotX += phase * 0.6;
            } else {
                this.animations.isSwitching = false;
                this.animations.switchWeapon = 0;
            }
        }
        
        // ===== ПРИМЕНЯЕМ ТРАНСФОРМАЦИИ =====
        this.weaponMesh.position.set(
            config.position.x + offsetX,
            config.position.y + offsetY,
            config.position.z + offsetZ
        );
        
        this.weaponMesh.rotation.set(
            config.rotation.x + rotX,
            config.rotation.y + rotY,
            config.rotation.z + rotZ
        );
        
        // ===== СТРЕЛЬБА =====
        if (this.isShooting && !this.animations.isReloading && !this.animations.isSwitching) {
            this.shoot();
        }
    }
    
    shoot() {
        const player = this.game.localPlayer;
        if (!player) return;
        
        const weapon = player.weapons[player.currentWeapon];
        if (!weapon || weapon.ammo <= 0) {
            this.game.network.reload();
            return;
        }
        
        const now = Date.now();
        const fireRates = [100, 70, 1500, 800, 300];
        if (now - this.lastShot < fireRates[player.currentWeapon]) {
            return;
        }
        this.lastShot = now;
        
        this.animations.recoil = 1;
        
        // Отдача камеры
        const recoilPatterns = [
            { x: 0.014, y: 0.006 },
            { x: 0.009, y: 0.005 },
            { x: 0.045, y: 0.012 },
            { x: 0.028, y: 0.018 },
            { x: 0.012, y: 0.008 }
        ];
        const recoil = recoilPatterns[player.currentWeapon];
        this.game.rotation.x += recoil.x + (Math.random() - 0.5) * 0.004;
        this.game.rotation.y += (Math.random() - 0.5) * recoil.y;
        
        // Анимация стрельбы у других игроков
        this.game.players.forEach(p => {
            if (p.id !== player.id) {
                // Будет обрабатываться через сервер
            }
        });
        
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(this.game.camera.quaternion);
        
        const position = this.game.camera.position.clone();
        
        this.game.addBullet({
            id: 'local_' + Math.random(),
            position: { x: position.x, y: position.y, z: position.z },
            direction: { x: direction.x, y: direction.y, z: direction.z }
        });
        
        this.game.network.shoot(
            { x: position.x, y: position.y, z: position.z },
            { x: direction.x, y: direction.y, z: direction.z }
        );
        
        this.showMuzzleFlash();
        this.playShootSound(player.currentWeapon);
    }
    
    showMuzzleFlash() {
        const flash = new THREE.PointLight(0xffaa00, 2.5, 4);
        flash.position.set(0, -0.05, -0.75);
        this.weaponGroup.add(flash);
        
        const flashGeometry = new THREE.SphereGeometry(0.03, 8, 8);
        const flashMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xffff44, 
            transparent: true, 
            opacity: 0.9 
        });
        const flashMesh = new THREE.Mesh(flashGeometry, flashMaterial);
        flashMesh.position.set(0, -0.05, -0.75);
        this.weaponGroup.add(flashMesh);
        
        setTimeout(() => {
            this.weaponGroup.remove(flash);
            this.weaponGroup.remove(flashMesh);
        }, 45);
    }
    
    playShootSound(weaponIndex) {
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const noiseNode = this.audioContext.createOscillator();
            const noiseGain = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            noiseNode.connect(noiseGain);
            noiseGain.connect(this.audioContext.destination);
            
            const sounds = [
                { freq: 140, duration: 0.14 },  // AK
                { freq: 190, duration: 0.09 },  // SMG
                { freq: 75, duration: 0.28 },   // Sniper
                { freq: 85, duration: 0.2 },    // Shotgun
                { freq: 240, duration: 0.11 }   // Pistol
            ];
            
            const sound = sounds[weaponIndex];
            
            oscillator.frequency.setValueAtTime(sound.freq, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(
                sound.freq * 0.4, 
                this.audioContext.currentTime + sound.duration
            );
            oscillator.type = 'sawtooth';
            
            noiseNode.frequency.setValueAtTime(900, this.audioContext.currentTime);
            noiseNode.type = 'square';
            
            gainNode.gain.setValueAtTime(0.28, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + sound.duration);
            
            noiseGain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + sound.duration * 0.4);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + sound.duration);
            noiseNode.start(this.audioContext.currentTime);
            noiseNode.stop(this.audioContext.currentTime + sound.duration * 0.4);
        } catch (e) {
            console.log('Audio error:', e);
        }
    }
    
    playReloadSound() {
        try {
            setTimeout(() => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                osc.frequency.setValueAtTime(280, this.audioContext.currentTime);
                osc.frequency.exponentialRampToValueAtTime(90, this.audioContext.currentTime + 0.12);
                osc.type = 'square';
                gain.gain.setValueAtTime(0.12, this.audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.12);
                osc.start();
                osc.stop(this.audioContext.currentTime + 0.12);
            }, 250);
            
            setTimeout(() => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                osc.frequency.setValueAtTime(180, this.audioContext.currentTime);
                osc.frequency.exponentialRampToValueAtTime(350, this.audioContext.currentTime + 0.1);
                osc.type = 'square';
                gain.gain.setValueAtTime(0.18, this.audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                osc.start();
                osc.stop(this.audioContext.currentTime + 0.1);
            }, this.animations.reloadDuration * 550);
            
            setTimeout(() => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                osc.frequency.setValueAtTime(140, this.audioContext.currentTime);
                osc.frequency.exponentialRampToValueAtTime(70, this.audioContext.currentTime + 0.15);
                osc.type = 'sawtooth';
                gain.gain.setValueAtTime(0.15, this.audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
                osc.start();
                osc.stop(this.audioContext.currentTime + 0.15);
            }, this.animations.reloadDuration * 850);
        } catch (e) {
            console.log('Audio error:', e);
        }
    }
}