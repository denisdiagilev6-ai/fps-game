export class Models {
    
    // ==================== МОДЕЛЬ ИГРОКА (УВЕЛИЧЕННАЯ) ====================
    static createPlayerModel(team) {
    const group = new THREE.Group();
    
    const uniformColor = team === 'red' ? 0x4a5d4a : 0x3d4a5a;
    const vestColor = team === 'red' ? 0x5c5c3d : 0x4a4a5a;
    const skinColor = 0xd4a574;
    const bootColor = 0x1a1a1a;
    const helmetColor = team === 'red' ? 0x4a4a3a : 0x3a3a4a;
    
    // ===== НОГИ =====
    const leftLeg = Models.createMilitaryLeg(uniformColor, bootColor);
    leftLeg.position.set(-0.18, 0, 0);
    group.add(leftLeg);
    
    const rightLeg = Models.createMilitaryLeg(uniformColor, bootColor);
    rightLeg.position.set(0.18, 0, 0);
    group.add(rightLeg);
    
    // ===== ТЕЛО =====
    const torso = Models.createMilitaryTorso(uniformColor, vestColor);
    torso.position.y = 1.0;
    group.add(torso);
    
    // ===== РУКИ =====
    const leftArm = Models.createMilitaryArm(uniformColor, skinColor, 'left');
    leftArm.position.set(-0.5, 1.2, 0);
    group.add(leftArm);
    
    const rightArm = Models.createMilitaryArm(uniformColor, skinColor, 'right');
    rightArm.position.set(0.5, 1.2, 0);
    group.add(rightArm);
    
    // ===== ГОЛОВА - ПОЗИЦИЯ НИЖЕ (было 1.75, стало 1.55) =====
    const head = Models.createMilitaryHead(skinColor, helmetColor, team);
    head.position.y = 1.55;
    group.add(head);
    
    // ===== СНАРЯЖЕНИЕ =====
    const gear = Models.createMilitaryGear(vestColor);
    gear.position.y = 1.05;
    group.add(gear);
    
    return group;
}
    
    static createMilitaryLeg(uniformColor, bootColor) {
        const leg = new THREE.Group();
        
        // Бедро
        const thigh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.1, 0.4, 8),
            new THREE.MeshPhongMaterial({ color: uniformColor })
        );
        thigh.position.y = 0.55;
        leg.add(thigh);
        
        // Колено (наколенник)
        const kneePad = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.1, 0.08),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        kneePad.position.set(0, 0.35, 0.06);
        leg.add(kneePad);
        
        // Голень
        const shin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.08, 0.35, 8),
            new THREE.MeshPhongMaterial({ color: uniformColor })
        );
        shin.position.y = 0.2;
        leg.add(shin);
        
        // Ботинок (берц)
        const boot = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.12, 0.22),
            new THREE.MeshPhongMaterial({ color: bootColor })
        );
        boot.position.set(0, 0.06, 0.02);
        leg.add(boot);
        
        // Подошва
        const sole = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.03, 0.24),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        sole.position.set(0, 0.015, 0.02);
        leg.add(sole);
        
        return leg;
    }
    
    static createMilitaryTorso(uniformColor, vestColor) {
        const torso = new THREE.Group();
        
        // Основа торса
        const chest = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.5, 0.3),
            new THREE.MeshPhongMaterial({ color: uniformColor })
        );
        chest.position.y = 0.15;
        torso.add(chest);
        
        // Живот
        const belly = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.25, 0.28),
            new THREE.MeshPhongMaterial({ color: uniformColor })
        );
        belly.position.y = -0.15;
        torso.add(belly);
        
        // Бронежилет
        const vestFront = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.45, 0.15),
            new THREE.MeshPhongMaterial({ color: vestColor })
        );
        vestFront.position.set(0, 0.1, 0.18);
        torso.add(vestFront);
        
        const vestBack = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.45, 0.1),
            new THREE.MeshPhongMaterial({ color: vestColor })
        );
        vestBack.position.set(0, 0.1, -0.15);
        torso.add(vestBack);
        
        // Плечевые накладки
        const shoulderPadL = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.08, 0.15),
            new THREE.MeshPhongMaterial({ color: vestColor })
        );
        shoulderPadL.position.set(-0.32, 0.35, 0);
        torso.add(shoulderPadL);
        
        const shoulderPadR = shoulderPadL.clone();
        shoulderPadR.position.x = 0.32;
        torso.add(shoulderPadR);
        
        // Воротник
        const collar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.18, 0.1, 8),
            new THREE.MeshPhongMaterial({ color: uniformColor })
        );
        collar.position.y = 0.4;
        torso.add(collar);
        
        return torso;
    }
    
    static createMilitaryArm(uniformColor, skinColor, side) {
        const arm = new THREE.Group();
        
        // Плечо
        const shoulder = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 8, 8),
            new THREE.MeshPhongMaterial({ color: uniformColor })
        );
        arm.add(shoulder);
        
        // Верхняя часть руки
        const upperArm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.065, 0.28, 8),
            new THREE.MeshPhongMaterial({ color: uniformColor })
        );
        upperArm.position.y = -0.18;
        arm.add(upperArm);
        
        // Локоть (налокотник)
        const elbowPad = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.08, 0.06),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        elbowPad.position.set(side === 'left' ? -0.03 : 0.03, -0.32, 0);
        arm.add(elbowPad);
        
        // Предплечье
        const forearm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.05, 0.25, 8),
            new THREE.MeshPhongMaterial({ color: uniformColor })
        );
        forearm.position.y = -0.48;
        arm.add(forearm);
        
        // Перчатка
        const glove = new THREE.Mesh(
            new THREE.BoxGeometry(0.07, 0.1, 0.05),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        glove.position.y = -0.65;
        arm.add(glove);
        
        return arm;
    }
    
    static createMilitaryHead(skinColor, helmetColor, team) {
        const head = new THREE.Group();
        
        // Голова
        const skull = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 12, 12),
            new THREE.MeshPhongMaterial({ color: skinColor })
        );
        head.add(skull);
        
        // Шлем
        const helmet = new THREE.Group();
        
        // Основа шлема
        const helmetBase = new THREE.Mesh(
            new THREE.SphereGeometry(0.23, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
            new THREE.MeshPhongMaterial({ color: helmetColor })
        );
        helmetBase.position.y = 0.02;
        helmet.add(helmetBase);
        
        // Обод шлема
        const helmetRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.21, 0.025, 8, 20),
            new THREE.MeshPhongMaterial({ color: helmetColor })
        );
        helmetRim.rotation.x = Math.PI / 2;
        helmetRim.position.y = 0.02;
        helmet.add(helmetRim);
        
        // Крепление на шлеме
        const mount = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.04, 0.06),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        mount.position.set(0, 0.2, 0.15);
        helmet.add(mount);
        
        head.add(helmet);
        
        // Очки/маска
        const goggles = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.08, 0.05),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        goggles.position.set(0, 0.06, 0.18);
        head.add(goggles);
        
        // Линзы
        const lensMat = new THREE.MeshPhongMaterial({ 
            color: team === 'red' ? 0xff4400 : 0x00aaff,
            transparent: true,
            opacity: 0.6
        });
        
        const lensL = new THREE.Mesh(
            new THREE.CircleGeometry(0.035, 12),
            lensMat
        );
        lensL.position.set(-0.08, 0.06, 0.2);
        head.add(lensL);
        
        const lensR = lensL.clone();
        lensR.position.x = 0.08;
        head.add(lensR);
        
        // Балаклава/маска на лице
        const mask = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 0.12, 0.1),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        mask.position.set(0, -0.08, 0.12);
        head.add(mask);
        
        return head;
    }
    
    static createMilitaryGear(vestColor) {
        const gear = new THREE.Group();
        
        // Подсумки на груди
        for (let i = -1; i <= 1; i++) {
            const pouch = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.12, 0.06),
                new THREE.MeshPhongMaterial({ color: 0x3a3a3a })
            );
            pouch.position.set(i * 0.14, -0.08, 0.25);
            gear.add(pouch);
        }
        
        // Пояс
        const belt = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.08, 0.32),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        belt.position.y = -0.35;
        gear.add(belt);
        
        // Кобура
        const holster = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.14, 0.06),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        holster.position.set(0.32, -0.4, 0.05);
        gear.add(holster);
        
        // Подсумок на поясе
        const beltPouch = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.1, 0.08),
            new THREE.MeshPhongMaterial({ color: 0x3a3a3a })
        );
        beltPouch.position.set(-0.28, -0.35, 0.15);
        gear.add(beltPouch);
        
        // Рация на плече
        const radio = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.12, 0.03),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        radio.position.set(-0.35, 0.2, 0.1);
        gear.add(radio);
        
        // Антенна рации
        const antenna = new THREE.Mesh(
            new THREE.CylinderGeometry(0.005, 0.005, 0.15, 6),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        antenna.position.set(-0.35, 0.32, 0.1);
        gear.add(antenna);
        
        return gear;
    }
    
    // ==================== МОДЕЛИ ОРУЖИЯ ====================
    
    // AK-74
    static createAssaultRifle() {
        const gun = new THREE.Group();
        const metalDark = 0x1a1a1a;
        const metalGray = 0x3a3a3a;
        const bakelite = 0x8b4513;
        const wood = 0x5c3a21;
        
        // Ствольная коробка
        const receiver = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, 0.075, 0.28),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        gun.add(receiver);
        
        // Крышка ствольной коробки
        const dustCover = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.025, 0.22),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        dustCover.position.set(0, 0.045, -0.02);
        gun.add(dustCover);
        
        // Газовая трубка
        const gasTube = new THREE.Mesh(
            new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        gasTube.rotation.x = Math.PI / 2;
        gasTube.position.set(0, 0.035, -0.24);
        gun.add(gasTube);
        
        // Цевьё нижнее
        const handguardLower = new THREE.Mesh(
            new THREE.BoxGeometry(0.048, 0.045, 0.18),
            new THREE.MeshPhongMaterial({ color: bakelite })
        );
        handguardLower.position.set(0, -0.008, -0.2);
        gun.add(handguardLower);
        
        // Цевьё верхнее
        const handguardUpper = new THREE.Mesh(
            new THREE.BoxGeometry(0.042, 0.028, 0.16),
            new THREE.MeshPhongMaterial({ color: bakelite })
        );
        handguardUpper.position.set(0, 0.035, -0.22);
        gun.add(handguardUpper);
        
        // Ствол
        const barrel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 0.35, 8),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.02, -0.45);
        gun.add(barrel);
        
        // Дульный тормоз-компенсатор АК-74
        const muzzleBase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.016, 0.014, 0.07, 8),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        muzzleBase.rotation.x = Math.PI / 2;
        muzzleBase.position.set(0, 0.02, -0.65);
        gun.add(muzzleBase);
        
        // Камера компенсатора
        const muzzleChamber = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.016, 0.025, 8),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        muzzleChamber.rotation.x = Math.PI / 2;
        muzzleChamber.position.set(0, 0.02, -0.69);
        gun.add(muzzleChamber);
        
        // Мушка
        const frontSightBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.025, 0.04, 0.02),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        frontSightBase.position.set(0, 0.055, -0.3);
        gun.add(frontSightBase);
        
        const frontSight = new THREE.Mesh(
            new THREE.BoxGeometry(0.004, 0.02, 0.004),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        frontSight.position.set(0, 0.08, -0.3);
        gun.add(frontSight);
        
        // Целик
        const rearSightBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 0.025, 0.02),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        rearSightBase.position.set(0, 0.055, 0.06);
        gun.add(rearSightBase);
        
        // Магазин (изогнутый бакелитовый)
        const magazineGroup = new THREE.Group();
        
        const magBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.024, 0.14, 0.065),
            new THREE.MeshPhongMaterial({ color: bakelite })
        );
        magBody.position.set(0.008, -0.05, 0);
        magBody.rotation.x = 0.12;
        magazineGroup.add(magBody);
        
        // Рёбра жёсткости на магазине
        for (let i = 0; i < 3; i++) {
            const rib = new THREE.Mesh(
                new THREE.BoxGeometry(0.003, 0.12, 0.06),
                new THREE.MeshPhongMaterial({ color: 0x6b3a10 })
            );
            rib.position.set(0.015, -0.05 + i * 0.002, 0);
            rib.rotation.x = 0.12;
            magazineGroup.add(rib);
        }
        
        magazineGroup.position.set(0, -0.055, 0.02);
        gun.add(magazineGroup);
        
        // Пистолетная рукоятка
        const grip = new THREE.Mesh(
            new THREE.BoxGeometry(0.038, 0.1, 0.045),
            new THREE.MeshPhongMaterial({ color: bakelite })
        );
        grip.position.set(0, -0.075, 0.13);
        grip.rotation.x = 0.28;
        gun.add(grip);
        
        // Приклад
        const stockBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.04, 0.055, 0.08),
            new THREE.MeshPhongMaterial({ color: wood })
        );
        stockBase.position.set(0, 0, 0.18);
        gun.add(stockBase);
        
        const stockMain = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 0.06, 0.18),
            new THREE.MeshPhongMaterial({ color: wood })
        );
        stockMain.position.set(0, -0.012, 0.32);
        gun.add(stockMain);
        
        const buttplate = new THREE.Mesh(
            new THREE.BoxGeometry(0.04, 0.075, 0.018),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        buttplate.position.set(0, -0.008, 0.415);
        gun.add(buttplate);
        
        return gun;
    }
    
    // SMG
    static createSMG() {
        const gun = new THREE.Group();
        const metalDark = 0x1a1a1a;
        
        // Ствольная коробка
        const receiver = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.07, 0.22),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        gun.add(receiver);
        
        // Ствол
        const barrel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 0.15, 8),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0, -0.18);
        gun.add(barrel);
        
        // Глушитель
        const suppressor = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.022, 0.1, 12),
            new THREE.MeshPhongMaterial({ color: 0x2d2d2d })
        );
        suppressor.rotation.x = Math.PI / 2;
        suppressor.position.set(0, 0, -0.3);
        gun.add(suppressor);
        
        // Магазин
        const magazine = new THREE.Mesh(
            new THREE.BoxGeometry(0.02, 0.12, 0.04),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        magazine.position.set(0, -0.09, 0);
        gun.add(magazine);
        
        // Рукоятка
        const grip = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 0.07, 0.04),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        grip.position.set(0, -0.06, 0.08);
        grip.rotation.x = 0.25;
        gun.add(grip);
        
        // Приклад
        const stockArm = new THREE.Mesh(
            new THREE.BoxGeometry(0.01, 0.035, 0.1),
            new THREE.MeshPhongMaterial({ color: 0x3a3a3a })
        );
        stockArm.position.set(0, 0.015, 0.16);
        gun.add(stockArm);
        
        const stockPad = new THREE.Mesh(
            new THREE.BoxGeometry(0.025, 0.05, 0.015),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        stockPad.position.set(0, 0.015, 0.22);
        gun.add(stockPad);
        
        return gun;
    }
    
    // Снайперская винтовка
    static createSniperRifle() {
        const gun = new THREE.Group();
        const metalDark = 0x1a1a1a;
        const metalGray = 0x3a3a3a;
        const wood = 0x3d2817;
        
        // Основа
        const mainBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, 0.09, 0.5),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        gun.add(mainBody);
        
        // Ствол
        const barrel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.016, 0.018, 0.5, 8),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.02, -0.48);
        gun.add(barrel);
        
        // Дульный тормоз
        const muzzleBrake = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.02, 0.06, 8),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        muzzleBrake.rotation.x = Math.PI / 2;
        muzzleBrake.position.set(0, 0.02, -0.75);
        gun.add(muzzleBrake);
        
        // Оптический прицел
        const scope = Models.createScope();
        scope.position.set(0, 0.1, -0.05);
        gun.add(scope);
        
        // Магазин
        const magazine = new THREE.Mesh(
            new THREE.BoxGeometry(0.022, 0.06, 0.05),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        magazine.position.set(0, -0.06, 0.08);
        gun.add(magazine);
        
        // Затворная рама
        const boltCarrier = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 0.04, 0.12),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        boltCarrier.position.set(0.03, 0.03, 0.05);
        gun.add(boltCarrier);
        
        // Рукоятка затвора
        const boltHandle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.008, 0.008, 0.04, 6),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        boltHandle.rotation.z = Math.PI / 2;
        boltHandle.position.set(0.06, 0.03, 0.05);
        gun.add(boltHandle);
        
        // Приклад
        const stock = new THREE.Mesh(
            new THREE.BoxGeometry(0.045, 0.1, 0.2),
            new THREE.MeshPhongMaterial({ color: wood })
        );
        stock.position.set(0, -0.01, 0.35);
        gun.add(stock);
        
        // Щека приклада
        const cheekRest = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.035, 0.08),
            new THREE.MeshPhongMaterial({ color: wood })
        );
        cheekRest.position.set(0, 0.05, 0.3);
        gun.add(cheekRest);
        
        // Рукоятка
        const grip = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 0.08, 0.04),
            new THREE.MeshPhongMaterial({ color: wood })
        );
        grip.position.set(0, -0.07, 0.15);
        grip.rotation.x = 0.35;
        gun.add(grip);
        
        return gun;
    }
    
    // Дробовик
    static createShotgun() {
        const gun = new THREE.Group();
        const metalDark = 0x1a1a1a;
        const metalGray = 0x2a2a2a;
        const wood = 0x4a3020;
        
        // Ствольная коробка
        const receiver = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, 0.07, 0.18),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        gun.add(receiver);
        
        // Ствол
        const barrel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.02, 0.45, 12),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.015, -0.3);
        gun.add(barrel);
        
        // Подствольный магазин
        const tubeMag = new THREE.Mesh(
            new THREE.CylinderGeometry(0.016, 0.016, 0.35, 10),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        tubeMag.rotation.x = Math.PI / 2;
        tubeMag.position.set(0, -0.02, -0.24);
        gun.add(tubeMag);
        
        // Цевьё
        const pump = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.055, 0.1),
            new THREE.MeshPhongMaterial({ color: wood })
        );
        pump.position.set(0, -0.01, -0.12);
        gun.add(pump);
        
        // Приклад
        const stock = new THREE.Mesh(
            new THREE.BoxGeometry(0.045, 0.085, 0.18),
            new THREE.MeshPhongMaterial({ color: wood })
        );
        stock.position.set(0, -0.01, 0.18);
        gun.add(stock);
        
        // Рукоятка
        const grip = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 0.075, 0.04),
            new THREE.MeshPhongMaterial({ color: wood })
        );
        grip.position.set(0, -0.06, 0.06);
        grip.rotation.x = 0.3;
        gun.add(grip);
        
        // Мушка
        const frontSight = new THREE.Mesh(
            new THREE.BoxGeometry(0.008, 0.018, 0.008),
            new THREE.MeshPhongMaterial({ color: 0xff6600 })
        );
        frontSight.position.set(0, 0.045, -0.5);
        gun.add(frontSight);
        
        return gun;
    }
    
    // Пистолет
    static createPistol() {
        const gun = new THREE.Group();
        const metalDark = 0x1a1a1a;
        const metalGray = 0x3a3a3a;
        
        // Затвор
        const slide = new THREE.Mesh(
            new THREE.BoxGeometry(0.022, 0.028, 0.11),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        slide.position.y = 0.014;
        gun.add(slide);
        
        // Насечки
        for (let i = 0; i < 6; i++) {
            const serration = new THREE.Mesh(
                new THREE.BoxGeometry(0.024, 0.002, 0.003),
                new THREE.MeshPhongMaterial({ color: metalGray })
            );
            serration.position.set(0, 0.025, 0.03 - i * 0.008);
            gun.add(serration);
        }
        
        // Ствол
        const barrel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.005, 0.005, 0.06, 8),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.014, -0.08);
        gun.add(barrel);
        
        // Рамка
        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(0.018, 0.018, 0.075),
            new THREE.MeshPhongMaterial({ color: metalGray })
        );
        frame.position.set(0, -0.005, 0.015);
        gun.add(frame);
        
        // Рукоятка
        const grip = new THREE.Mesh(
            new THREE.BoxGeometry(0.02, 0.05, 0.028),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        grip.position.set(0, -0.035, 0.038);
        grip.rotation.x = 0.15;
        gun.add(grip);
        
        // Магазин
        const magazine = new THREE.Mesh(
            new THREE.BoxGeometry(0.014, 0.04, 0.02),
            new THREE.MeshPhongMaterial({ color: metalDark })
        );
        magazine.position.set(0, -0.05, 0.038);
        gun.add(magazine);
        
        return gun;
    }
    
    // ==================== АКСЕССУАРЫ ====================
    
    static createRedDotSight() {
        const sight = new THREE.Group();
        
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.025, 0.03, 0.04),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        sight.add(body);
        
        const lens = new THREE.Mesh(
            new THREE.CircleGeometry(0.01, 12),
            new THREE.MeshPhongMaterial({ 
                color: 0x000033,
                transparent: true,
                opacity: 0.4
            })
        );
        lens.position.z = -0.021;
        sight.add(lens);
        
        const dot = new THREE.Mesh(
            new THREE.CircleGeometry(0.002, 8),
            new THREE.MeshBasicMaterial({ color: 0xff0000 })
        );
        dot.position.z = -0.02;
        sight.add(dot);
        
        return sight;
    }
    
    static createScope() {
        const scope = new THREE.Group();
        
        // Труба
        const tube = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.02, 0.16, 16),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        tube.rotation.x = Math.PI / 2;
        scope.add(tube);
        
        // Объектив
        const objective = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.02, 0.03, 16),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        objective.rotation.x = Math.PI / 2;
        objective.position.z = -0.09;
        scope.add(objective);
        
        // Линза
        const objectiveLens = new THREE.Mesh(
            new THREE.CircleGeometry(0.022, 16),
            new THREE.MeshPhongMaterial({ 
                color: 0x3366ff,
                transparent: true,
                opacity: 0.35
            })
        );
        objectiveLens.position.z = -0.105;
        scope.add(objectiveLens);
        
        // Окуляр
        const eyepiece = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.02, 0.025, 16),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        eyepiece.rotation.x = Math.PI / 2;
        eyepiece.position.z = 0.09;
        scope.add(eyepiece);
        
        // Барабанчик
        const turret = new THREE.Mesh(
            new THREE.CylinderGeometry(0.01, 0.01, 0.02, 12),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        turret.position.set(0, 0.028, 0);
        scope.add(turret);
        
        // Крепления
        const mount1 = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 0.025, 0.025),
            new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
        );
        mount1.position.set(0, -0.032, -0.04);
        scope.add(mount1);
        
        const mount2 = mount1.clone();
        mount2.position.z = 0.04;
        scope.add(mount2);
        
        return scope;
    }
}