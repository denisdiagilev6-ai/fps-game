import { Models } from './Models.js';

export class Player {
    constructor(game, id, data) {
        this.game = game;
        this.id = id;
        this.name = data.name;
        this.team = data.team;
        this.position = { ...data.position };
        this.targetPosition = { ...data.position };
        this.lastPosition = { ...data.position };
        this.rotation = data.rotation || 0;
        this.targetRotation = data.rotation || 0;
        this.pitch = data.pitch || 0;
        this.health = data.health;
        this.isDead = data.isDead;
        this.currentWeapon = data.currentWeapon || 0;
        this.kills = data.kills || 0;
        this.deaths = data.deaths || 0;
        
        // Анимации
        this.animations = {
            walkCycle: 0,
            isMoving: false,
            bobAmount: 0,
            breathe: 0,
            aimTime: 0,
            recoilTime: 0,
            isShooting: false
        };
        
        this.createMesh();
    }
    
    createMesh() {
    const group = new THREE.Group();
    
    this.modelContainer = new THREE.Group();
    
    // Модель игрока
    this.playerModel = Models.createPlayerModel(this.team);
    this.playerModel.position.y = 0;
    this.modelContainer.add(this.playerModel);
    
    // Ссылки на части тела
    this.bodyParts = {
        leftLeg: this.playerModel.children[0],
        rightLeg: this.playerModel.children[1],
        torso: this.playerModel.children[2],
        leftArm: this.playerModel.children[3],
        rightArm: this.playerModel.children[4],
        head: this.playerModel.children[5],
        gear: this.playerModel.children[6]
    };
    
    // Оружие в руках
    this.weaponMesh = this.createWeaponForPlayer(this.currentWeapon);
    this.weaponContainer = new THREE.Group();
    this.weaponContainer.add(this.weaponMesh);
    
    // Позиция оружия - ВПЕРЕДИ игрока (отрицательный Z потому что модель развёрнута)
    this.weaponContainer.position.set(0.3, 1.1, 0.4);
    
    // Оружие повёрнуто на 180° чтобы компенсировать поворот модели
    this.weaponContainer.rotation.set(0, Math.PI, 0);
    
    this.modelContainer.add(this.weaponContainer);
    
    // МАСШТАБ
    this.modelContainer.scale.set(2.4, 2.4, 2.4);
    
    group.add(this.modelContainer);
    
    // Имя
    const nameSprite = this.createNameTag();
    nameSprite.position.y = 5.3;
    group.add(nameSprite);
    
    // Здоровье
    this.healthBarGroup = this.createHealthBar();
    this.healthBarGroup.position.y = 4.9;
    group.add(this.healthBarGroup);
    
    // Позиция
    group.position.set(this.position.x, this.position.y - 2, this.position.z);
    
    this.mesh = group;
    this.game.scene.add(this.mesh);
    
    if (this.isDead) {
        this.mesh.visible = false;
    }
}
    
    createWeaponForPlayer(weaponIndex) {
        let weapon;
        let scale = 1.3;
        
        switch(weaponIndex) {
            case 0: weapon = Models.createAssaultRifle(); scale = 1.4; break;
            case 1: weapon = Models.createSMG(); scale = 1.3; break;
            case 2: weapon = Models.createSniperRifle(); scale = 1.2; break;
            case 3: weapon = Models.createShotgun(); scale = 1.3; break;
            case 4: weapon = Models.createPistol(); scale = 1.5; break;
            default: weapon = Models.createAssaultRifle(); scale = 1.4;
        }
        
        weapon.scale.set(scale, scale, scale);
        // Оружие уже смотрит в правильную сторону
        weapon.rotation.set(0, 0, 0);
        return weapon;
    }
    
    createNameTag() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.beginPath();
        ctx.roundRect(20, 20, 472, 88, 15);
        ctx.fill();
        
        ctx.fillStyle = this.team === 'red' ? '#ff4444' : '#4488ff';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.name, 256, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        const sprite = new THREE.Sprite(
            new THREE.SpriteMaterial({ map: texture, transparent: true })
        );
        sprite.scale.set(4, 1, 1);
        
        return sprite;
    }
    
    createHealthBar() {
        const group = new THREE.Group();
        
        const bg = new THREE.Mesh(
            new THREE.PlaneGeometry(2.2, 0.22),
            new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.8 })
        );
        group.add(bg);
        
        const border = new THREE.Mesh(
            new THREE.PlaneGeometry(2.3, 0.28),
            new THREE.MeshBasicMaterial({ color: 0x333333 })
        );
        border.position.z = -0.01;
        group.add(border);
        
        this.healthFill = new THREE.Mesh(
            new THREE.PlaneGeometry(2.0, 0.16),
            new THREE.MeshBasicMaterial({ color: 0x00ff00 })
        );
        this.healthFill.position.z = 0.01;
        group.add(this.healthFill);
        
        return group;
    }
    
    triggerShootAnimation() {
        this.animations.isShooting = true;
        this.animations.recoilTime = 1;
    }
    
    updateFromServer(data) {
        this.lastPosition = { ...this.targetPosition };
        this.targetPosition = { ...data.position };
        this.targetRotation = data.rotation;
        this.pitch = data.pitch;
        this.health = data.health;
        this.isDead = data.isDead;
        
        const dx = this.targetPosition.x - this.lastPosition.x;
        const dz = this.targetPosition.z - this.lastPosition.z;
        this.animations.isMoving = Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01;
        
        if (data.currentWeapon !== undefined && this.currentWeapon !== data.currentWeapon) {
            this.currentWeapon = data.currentWeapon;
            this.switchWeaponModel(data.currentWeapon);
        }
        
        const healthPercent = Math.max(0, this.health / 100);
        this.healthFill.scale.x = healthPercent;
        this.healthFill.position.x = (healthPercent - 1) * 1.0;
        
        if (healthPercent > 0.5) {
            this.healthFill.material.color.setHex(0x00ff00);
        } else if (healthPercent > 0.25) {
            this.healthFill.material.color.setHex(0xffff00);
        } else {
            this.healthFill.material.color.setHex(0xff0000);
        }
        
        this.mesh.visible = !this.isDead;
    }
    
    switchWeaponModel(weaponIndex) {
    if (this.weaponMesh && this.weaponContainer) {
        this.weaponContainer.remove(this.weaponMesh);
        this.weaponMesh.traverse((child) => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(m => m.dispose());
                } else {
                    child.material.dispose();
                }
            }
        });
    }
    
    this.weaponMesh = this.createWeaponForPlayer(weaponIndex);
    this.weaponContainer.add(this.weaponMesh);
    
    // Убедимся что контейнер правильно повёрнут
    this.weaponContainer.rotation.set(0, Math.PI, 0);
}
    
    update(delta) {
    if (!this.mesh) return;
    
    // Интерполяция позиции
    const lerp = 0.15;
    this.position.x += (this.targetPosition.x - this.position.x) * lerp;
    this.position.y += (this.targetPosition.y - this.position.y) * lerp;
    this.position.z += (this.targetPosition.z - this.position.z) * lerp;
    
    // Интерполяция поворота
    let rotDiff = this.targetRotation - this.rotation;
    if (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
    if (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
    this.rotation += rotDiff * lerp;
    
    this.mesh.position.set(this.position.x, this.position.y - 2, this.position.z);
    
    // ===== АНИМАЦИЯ ХОДЬБЫ =====
    if (this.animations.isMoving) {
        this.animations.walkCycle += delta * 12;
        this.animations.bobAmount = Math.min(this.animations.bobAmount + delta * 6, 1);
    } else {
        this.animations.bobAmount = Math.max(this.animations.bobAmount - delta * 4, 0);
        this.animations.walkCycle *= 0.95;
    }
    
    // Анимация ног
    if (this.bodyParts.leftLeg && this.bodyParts.rightLeg) {
        const legSwing = Math.sin(this.animations.walkCycle) * 0.5 * this.animations.bobAmount;
        this.bodyParts.leftLeg.rotation.x = legSwing;
        this.bodyParts.rightLeg.rotation.x = -legSwing;
    }
    
    // Анимация рук
    if (this.bodyParts.leftArm && this.bodyParts.rightArm) {
        const baseArmAngle = -0.8;
        const armSwing = Math.sin(this.animations.walkCycle) * 0.15 * this.animations.bobAmount;
        
        this.bodyParts.leftArm.rotation.x = baseArmAngle + armSwing * 0.5;
        this.bodyParts.leftArm.rotation.z = 0.3;
        
        this.bodyParts.rightArm.rotation.x = baseArmAngle - armSwing * 0.3;
        this.bodyParts.rightArm.rotation.z = -0.2;
    }
    
    // ===== АНИМАЦИЯ ОТДАЧИ =====
    if (this.animations.recoilTime > 0) {
        this.animations.recoilTime -= delta * 8;
        
        if (this.weaponContainer) {
            const recoil = Math.sin(this.animations.recoilTime * Math.PI) * 0.08;
            // Отдача назад (положительный Z потому что оружие повёрнуто)
            this.weaponContainer.position.z = 0.4 + recoil;
            this.weaponContainer.rotation.x = -recoil * 0.5;
        }
        
        if (this.bodyParts.rightArm) {
            this.bodyParts.rightArm.rotation.x += this.animations.recoilTime * 0.1;
        }
    } else {
        this.animations.isShooting = false;
        if (this.weaponContainer) {
            this.weaponContainer.position.z = 0.4;
            this.weaponContainer.rotation.x = 0;
        }
    }
    
    // ===== ДЫХАНИЕ =====
    this.animations.breathe += delta;
    const breatheAmount = Math.sin(this.animations.breathe * 2) * 0.008;
    
    if (this.bodyParts.torso) {
        this.bodyParts.torso.position.y = 1.0 + breatheAmount;
    }
    if (this.bodyParts.head) {
        this.bodyParts.head.position.y = 1.55 + breatheAmount;
    }
    if (this.bodyParts.gear) {
        this.bodyParts.gear.position.y = 1.05 + breatheAmount;
    }
    
    // ===== ПОВОРОТ МОДЕЛИ =====
    this.modelContainer.rotation.y = this.rotation + Math.PI;
    
    // Оружие следует за взглядом (инвертировано из-за поворота)
    if (this.weaponContainer) {
        this.weaponContainer.rotation.x = -this.pitch * 0.3;
        this.weaponContainer.rotation.y = Math.PI; // Сохраняем поворот на 180°
    }
    
    // Голова смотрит вверх/вниз
    if (this.bodyParts.head) {
        this.bodyParts.head.rotation.x = -this.pitch * 0.3;
    }
    
    // Спрайты к камере
    this.healthBarGroup.lookAt(this.game.camera.position);
}
    
    destroy() {
        if (this.mesh) {
            this.game.scene.remove(this.mesh);
            this.mesh.traverse((child) => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(m => m.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            });
        }
    }
}