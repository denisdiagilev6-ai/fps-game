export class World {
    constructor(game) {
        this.game = game;
        this.obstacles = [];
        this.obstaclesMeshes = [];
        
        this.createEnvironment();
    }
    
    createEnvironment() {
        // Серое небо
        this.game.scene.background = new THREE.Color(0x708090);
        
        // Густой туман
        this.game.scene.fog = new THREE.Fog(0x708090, 30, 200);
        
        // Тусклое освещение
        const ambientLight = new THREE.AmbientLight(0x666666, 0.6);
        this.game.scene.add(ambientLight);
        
        // Солнце сквозь тучи
        const directionalLight = new THREE.DirectionalLight(0xffffcc, 0.7);
        directionalLight.position.set(30, 80, 30);
        directionalLight.castShadow = true;
        this.game.scene.add(directionalLight);
        
        // Второй источник (отражённый свет)
        const fillLight = new THREE.DirectionalLight(0x9999aa, 0.3);
        fillLight.position.set(-30, 30, -30);
        this.game.scene.add(fillLight);
        
        this.createGround();
        this.createBoundaryWalls();
        this.createSkybox();
    }
    
    createGround() {
        // Асфальт/бетон
        const groundGeometry = new THREE.PlaneGeometry(200, 200, 100, 100);
        
        // Неровности
        const vertices = groundGeometry.attributes.position.array;
        for (let i = 0; i < vertices.length; i += 3) {
            vertices[i + 2] = (Math.random() - 0.5) * 0.3;
        }
        groundGeometry.computeVertexNormals();
        
        // Текстура асфальта
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        
        // Базовый цвет
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(0, 0, 512, 512);
        
        // Трещины и грязь
        for (let i = 0; i < 2000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const shade = Math.random() * 30 - 15;
            ctx.fillStyle = `rgb(${58 + shade}, ${58 + shade}, ${58 + shade})`;
            ctx.fillRect(x, y, Math.random() * 4 + 1, Math.random() * 4 + 1);
        }
        
        // Большие трещины
        ctx.strokeStyle = '#2a2a2a';
        ctx.lineWidth = 2;
        for (let i = 0; i < 20; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * 512, Math.random() * 512);
            for (let j = 0; j < 5; j++) {
                ctx.lineTo(
                    ctx.canvas.width * Math.random(),
                    ctx.canvas.height * Math.random()
                );
            }
            ctx.stroke();
        }
        
        const groundTexture = new THREE.CanvasTexture(canvas);
        groundTexture.wrapS = THREE.RepeatWrapping;
        groundTexture.wrapT = THREE.RepeatWrapping;
        groundTexture.repeat.set(15, 15);
        
        const groundMaterial = new THREE.MeshPhongMaterial({ 
            map: groundTexture,
            side: THREE.DoubleSide
        });
        
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.game.scene.add(ground);
        
        // Дороги
        this.createRoads();
    }
    
    createRoads() {
        const roadMaterial = new THREE.MeshPhongMaterial({ color: 0x2a2a2a });
        
        // Главная дорога
        const road1 = new THREE.Mesh(
            new THREE.PlaneGeometry(200, 12),
            roadMaterial
        );
        road1.rotation.x = -Math.PI / 2;
        road1.position.y = 0.02;
        this.game.scene.add(road1);
        
        // Перпендикулярная дорога
        const road2 = new THREE.Mesh(
            new THREE.PlaneGeometry(12, 200),
            roadMaterial
        );
        road2.rotation.x = -Math.PI / 2;
        road2.position.y = 0.02;
        this.game.scene.add(road2);
        
        // Разметка (потёртая)
        const markingMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x888888,
            transparent: true,
            opacity: 0.5
        });
        
        for (let i = -90; i < 90; i += 8) {
            if (Math.random() > 0.3) { // Некоторые стёрты
                const marking = new THREE.Mesh(
                    new THREE.PlaneGeometry(4, 0.3),
                    markingMaterial
                );
                marking.rotation.x = -Math.PI / 2;
                marking.position.set(i, 0.03, 0);
                this.game.scene.add(marking);
            }
        }
        
        // Воронки на дороге
        this.createCraters();
    }
    
    createCraters() {
        const craterMaterial = new THREE.MeshPhongMaterial({ color: 0x1a1a1a });
        
        for (let i = 0; i < 8; i++) {
            const crater = new THREE.Mesh(
                new THREE.CircleGeometry(2 + Math.random() * 3, 12),
                craterMaterial
            );
            crater.rotation.x = -Math.PI / 2;
            crater.position.set(
                (Math.random() - 0.5) * 150,
                0.01,
                (Math.random() - 0.5) * 150
            );
            this.game.scene.add(crater);
            
            // Края воронки
            const rim = new THREE.Mesh(
                new THREE.TorusGeometry(crater.geometry.parameters.radius, 0.3, 8, 16),
                new THREE.MeshPhongMaterial({ color: 0x4a4a4a })
            );
            rim.rotation.x = -Math.PI / 2;
            rim.position.copy(crater.position);
            rim.position.y = 0.1;
            this.game.scene.add(rim);
        }
    }
    
    createBoundaryWalls() {
        // Советские бетонные заборы по периметру
        const wallPositions = [
            { x: 0, z: -100, rotY: 0 },       // Север
            { x: 0, z: 100, rotY: Math.PI },   // Юг
            { x: -100, z: 0, rotY: Math.PI / 2 },  // Запад
            { x: 100, z: 0, rotY: -Math.PI / 2 }   // Восток
        ];
        
        wallPositions.forEach(pos => {
            this.createConcreteWall(pos.x, pos.z, pos.rotY);
        });
        
        // Угловые секции
        this.createCornerWalls();
    }
    
    createConcreteWall(centerX, centerZ, rotation) {
        const panelCount = 25;
        const panelWidth = 8;
        
        for (let i = 0; i < panelCount; i++) {
            const offset = (i - panelCount / 2) * panelWidth;
            
            const panel = this.createWallPanel();
            
            if (rotation === 0 || rotation === Math.PI) {
                panel.position.set(centerX + offset, 0, centerZ);
            } else {
                panel.position.set(centerX, 0, centerZ + offset);
            }
            panel.rotation.y = rotation;
            
            this.game.scene.add(panel);
            
            // Столб между панелями
            if (i < panelCount - 1) {
                const post = this.createWallPost();
                if (rotation === 0 || rotation === Math.PI) {
                    post.position.set(centerX + offset + panelWidth / 2, 0, centerZ);
                } else {
                    post.position.set(centerX, 0, centerZ + offset + panelWidth / 2);
                }
                this.game.scene.add(post);
            }
        }
    }
    
    createWallPanel() {
        const panel = new THREE.Group();
        
        // Основная панель
        const panelGeometry = new THREE.BoxGeometry(7.5, 4, 0.2);
        
        // Текстура бетона
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        
        // Серый бетон
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, 256, 128);
        
        // Грязь и потёки
        for (let i = 0; i < 500; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 128;
            const shade = Math.random() * 40 - 20;
            ctx.fillStyle = `rgb(${128 + shade}, ${128 + shade}, ${128 + shade})`;
            ctx.fillRect(x, y, 2, 2);
        }
        
        // Вертикальные потёки
        ctx.strokeStyle = 'rgba(50, 50, 50, 0.3)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 10; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * 256, 0);
            ctx.lineTo(Math.random() * 256, 128);
            ctx.stroke();
        }
        
        // Ромбовидный узор (типичный для советских заборов)
        ctx.strokeStyle = 'rgba(100, 100, 100, 0.5)';
        ctx.lineWidth = 2;
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 6; col++) {
                const x = col * 45 + 20;
                const y = row * 45 + 20;
                ctx.beginPath();
                ctx.moveTo(x, y + 20);
                ctx.lineTo(x + 20, y);
                ctx.lineTo(x + 40, y + 20);
                ctx.lineTo(x + 20, y + 40);
                ctx.closePath();
                ctx.stroke();
            }
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        const panelMaterial = new THREE.MeshPhongMaterial({ map: texture });
        
        const panelMesh = new THREE.Mesh(panelGeometry, panelMaterial);
        panelMesh.position.y = 2;
        panelMesh.castShadow = true;
        panel.add(panelMesh);
        
        // Случайные повреждения
        if (Math.random() > 0.7) {
            // Дыра в заборе
            const hole = new THREE.Mesh(
                new THREE.BoxGeometry(1 + Math.random(), 1 + Math.random(), 0.3),
                new THREE.MeshPhongMaterial({ color: 0x505050 })
            );
            hole.position.set(
                (Math.random() - 0.5) * 5,
                1 + Math.random() * 2,
                0
            );
            panel.add(hole);
        }
        
        // Граффити (иногда)
        if (Math.random() > 0.8) {
            const graffitiCanvas = document.createElement('canvas');
            graffitiCanvas.width = 64;
            graffitiCanvas.height = 32;
            const gCtx = graffitiCanvas.getContext('2d');
            gCtx.fillStyle = ['#ff0000', '#00ff00', '#0000ff', '#ffff00'][Math.floor(Math.random() * 4)];
            gCtx.font = 'bold 20px Arial';
            gCtx.fillText(['WAR', 'ZONE', 'HELP', '2024'][Math.floor(Math.random() * 4)], 5, 22);
            
            const graffitiTexture = new THREE.CanvasTexture(graffitiCanvas);
            const graffitiMaterial = new THREE.MeshBasicMaterial({ 
                map: graffitiTexture, 
                transparent: true 
            });
            const graffiti = new THREE.Mesh(
                new THREE.PlaneGeometry(1.5, 0.75),
                graffitiMaterial
            );
            graffiti.position.set((Math.random() - 0.5) * 3, 1.5 + Math.random(), 0.15);
            panel.add(graffiti);
        }
        
        return panel;
    }
    
    createWallPost() {
        const post = new THREE.Group();
        
        // Столб
        const postGeometry = new THREE.BoxGeometry(0.4, 4.5, 0.4);
        const postMaterial = new THREE.MeshPhongMaterial({ color: 0x707070 });
        const postMesh = new THREE.Mesh(postGeometry, postMaterial);
        postMesh.position.y = 2.25;
        postMesh.castShadow = true;
        post.add(postMesh);
        
        // Верхушка столба
        const cap = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.15, 0.5),
            postMaterial
        );
        cap.position.y = 4.5;
        post.add(cap);
        
        return post;
    }
    
    createCornerWalls() {
        const corners = [
            { x: -100, z: -100 },
            { x: 100, z: -100 },
            { x: -100, z: 100 },
            { x: 100, z: 100 }
        ];
        
        corners.forEach(corner => {
            const post = this.createWallPost();
            post.position.set(corner.x, 0, corner.z);
            post.scale.set(1.5, 1.1, 1.5);
            this.game.scene.add(post);
        });
    }
    
    createSkybox() {
        // Тёмные облака
        const cloudMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x555555, 
            transparent: true, 
            opacity: 0.6 
        });
        
        for (let i = 0; i < 40; i++) {
            const cloudGroup = new THREE.Group();
            
            for (let j = 0; j < 6; j++) {
                const cloudPart = new THREE.Mesh(
                    new THREE.SphereGeometry(8 + Math.random() * 8, 8, 8),
                    cloudMaterial
                );
                cloudPart.position.set(
                    Math.random() * 15 - 7.5,
                    Math.random() * 4,
                    Math.random() * 15 - 7.5
                );
                cloudGroup.add(cloudPart);
            }
            
            cloudGroup.position.set(
                Math.random() * 400 - 200,
                60 + Math.random() * 30,
                Math.random() * 400 - 200
            );
            
            this.game.scene.add(cloudGroup);
        }
        
        // Дым на горизонте
        this.createDistantSmoke();
    }
    
    createDistantSmoke() {
        const smokeMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x333333, 
            transparent: true, 
            opacity: 0.4 
        });
        
        for (let i = 0; i < 15; i++) {
            const angle = (i / 15) * Math.PI * 2;
            const distance = 120 + Math.random() * 30;
            
            const smoke = new THREE.Group();
            
            for (let j = 0; j < 5; j++) {
                const part = new THREE.Mesh(
                    new THREE.SphereGeometry(5 + Math.random() * 5, 8, 8),
                    smokeMaterial
                );
                part.position.y = j * 8 + Math.random() * 5;
                smoke.add(part);
            }
            
            smoke.position.set(
                Math.cos(angle) * distance,
                0,
                Math.sin(angle) * distance
            );
            
            this.game.scene.add(smoke);
        }
    }
    
    setObstacles(obstacles) {
        this.obstacles = obstacles;
        
        obstacles.forEach(obs => {
            let mesh;
            
            switch(obs.type) {
                case 'building':
                    mesh = this.createDestroyedBuilding(obs);
                    break;
                case 'crate':
                    mesh = this.createMilitaryCrate(obs);
                    break;
                case 'wall':
                    mesh = this.createRuinedWall(obs);
                    break;
                default:
                    mesh = this.createDebris(obs);
            }
            
            mesh.position.set(obs.x, obs.y, obs.z);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            
            this.game.scene.add(mesh);
            this.obstaclesMeshes.push(mesh);
        });
        
        // Спавн зоны
        this.createSpawnAreas();
        
        // Декорации
        this.createDecorations();
    }
    
    createDestroyedBuilding(obs) {
        const group = new THREE.Group();
        
        // Текстура разрушенного здания
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        // Грязный бетон
        const colors = ['#5a5a5a', '#4a4a4a', '#6a6a6a', '#555555'];
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.fillRect(0, 0, 256, 256);
        
        // Повреждения
        for (let i = 0; i < 300; i++) {
            ctx.fillStyle = `rgba(${30 + Math.random() * 40}, ${30 + Math.random() * 40}, ${30 + Math.random() * 40}, 0.5)`;
            ctx.fillRect(Math.random() * 256, Math.random() * 256, Math.random() * 8, Math.random() * 8);
        }
        
        // Окна (разбитые)
        const windowRows = Math.floor(obs.height / 5);
        const windowCols = Math.floor(obs.width / 4);
        
        for (let row = 0; row < windowRows; row++) {
            for (let col = 0; col < windowCols; col++) {
                const x = 20 + col * 60;
                const y = 20 + row * 70;
                
                // Некоторые окна целые, некоторые разбиты
                if (Math.random() > 0.4) {
                    ctx.fillStyle = '#1a1a1a';
                } else {
                    ctx.fillStyle = '#0a0a0a';
                }
                ctx.fillRect(x, y, 35, 45);
                
                // Рама
                ctx.strokeStyle = '#3a3a3a';
                ctx.lineWidth = 2;
                ctx.strokeRect(x, y, 35, 45);
            }
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        const buildingMaterial = new THREE.MeshPhongMaterial({ map: texture });
        
        // Основное здание (с неровным верхом)
        const buildingGeometry = new THREE.BoxGeometry(obs.width, obs.height, obs.depth);
        const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
        building.position.y = obs.height / 2;
        group.add(building);
        
        // Разрушенная часть сверху
        if (Math.random() > 0.5) {
            const rubbleTop = new THREE.Mesh(
                new THREE.BoxGeometry(obs.width * 0.6, obs.height * 0.2, obs.depth * 0.6),
                new THREE.MeshPhongMaterial({ color: 0x4a4a4a })
            );
            rubbleTop.position.set(
                (Math.random() - 0.5) * obs.width * 0.3,
                obs.height * 0.9,
                (Math.random() - 0.5) * obs.depth * 0.3
            );
            rubbleTop.rotation.set(
                Math.random() * 0.2,
                Math.random() * 0.5,
                Math.random() * 0.2
            );
            group.add(rubbleTop);
        }
        
        // Обломки у основания
        for (let i = 0; i < 5; i++) {
            const debris = new THREE.Mesh(
                new THREE.BoxGeometry(
                    1 + Math.random() * 2,
                    0.5 + Math.random(),
                    1 + Math.random() * 2
                ),
                new THREE.MeshPhongMaterial({ color: 0x5a5a5a })
            );
            debris.position.set(
                (Math.random() - 0.5) * (obs.width + 4),
                0.3,
                (Math.random() - 0.5) * (obs.depth + 4)
            );
            debris.rotation.y = Math.random() * Math.PI;
            group.add(debris);
        }
        
        return group;
    }
    
    createMilitaryCrate(obs) {
        const group = new THREE.Group();
        
        // Военный ящик
        const crateGeometry = new THREE.BoxGeometry(obs.width, obs.height, obs.depth);
        
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        
        // Зелёный военный цвет
        ctx.fillStyle = '#3d4a3d';
        ctx.fillRect(0, 0, 128, 128);
        
        // Металлические полосы
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(0, 0, 128, 10);
        ctx.fillRect(0, 118, 128, 10);
        ctx.fillRect(0, 55, 128, 18);
        
        // Маркировка
        ctx.fillStyle = '#1a1a1a';
        ctx.font = 'bold 20px Arial';
        ctx.fillText('AMMO', 30, 45);
        
        // Звезда
        ctx.fillStyle = '#8b0000';
        ctx.beginPath();
        ctx.moveTo(64, 70);
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const r = i % 2 === 0 ? 15 : 7;
            ctx.lineTo(64 + r * Math.cos(angle), 85 + r * Math.sin(angle));
        }
        ctx.closePath();
        ctx.fill();
        
        const texture = new THREE.CanvasTexture(canvas);
        const crateMaterial = new THREE.MeshPhongMaterial({ map: texture });
        
        const crate = new THREE.Mesh(crateGeometry, crateMaterial);
        crate.position.y = obs.height / 2;
        group.add(crate);
        
        return group;
    }
    
    createRuinedWall(obs) {
        const group = new THREE.Group();
        
        const wallGeometry = new THREE.BoxGeometry(obs.width, obs.height, obs.depth);
        
        // Текстура кирпича
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(0, 0, 128, 128);
        
        // Кирпичи
        ctx.fillStyle = '#8b5a2b';
        for (let row = 0; row < 8; row++) {
            const offset = row % 2 === 0 ? 0 : 16;
            for (let col = 0; col < 5; col++) {
                ctx.fillRect(col * 32 + offset - 8, row * 16 + 1, 30, 14);
            }
        }
        
        // Повреждения
        ctx.fillStyle = '#4a3a2a';
        for (let i = 0; i < 20; i++) {
            ctx.fillRect(Math.random() * 128, Math.random() * 128, Math.random() * 10, Math.random() * 10);
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(obs.width / 2, obs.height / 2);
        
        const wallMaterial = new THREE.MeshPhongMaterial({ map: texture });
        
        const wall = new THREE.Mesh(wallGeometry, wallMaterial);
        wall.position.y = obs.height / 2;
        group.add(wall);
        
        // Обломки
        for (let i = 0; i < 3; i++) {
            const brick = new THREE.Mesh(
                new THREE.BoxGeometry(0.4, 0.2, 0.2),
                new THREE.MeshPhongMaterial({ color: 0x8b5a2b })
            );
            brick.position.set(
                (Math.random() - 0.5) * (obs.width + 2),
                0.1,
                (Math.random() - 0.5) * 2
            );
            brick.rotation.set(Math.random(), Math.random(), Math.random());
            group.add(brick);
        }
        
        return group;
    }
    
    createDebris(obs) {
        const group = new THREE.Group();
        
        const debrisMaterial = new THREE.MeshPhongMaterial({ color: 0x5a5a5a });
        
        const main = new THREE.Mesh(
            new THREE.BoxGeometry(obs.width, obs.height, obs.depth),
            debrisMaterial
        );
        main.position.y = obs.height / 2;
        group.add(main);
        
        return group;
    }
    
    createSpawnAreas() {
        // Красная база - разрушенный гараж
        const redBase = this.createMilitaryBase(0xaa0000);
        redBase.position.set(-80, 0, -80);
        this.game.scene.add(redBase);
        
        // Синяя база
        const blueBase = this.createMilitaryBase(0x0000aa);
        blueBase.position.set(80, 0, 80);
        blueBase.rotation.y = Math.PI;
        this.game.scene.add(blueBase);
    }
    
    createMilitaryBase(color) {
        const base = new THREE.Group();
        
        // Бункер
        const bunker = new THREE.Mesh(
            new THREE.BoxGeometry(15, 4, 12),
            new THREE.MeshPhongMaterial({ color: 0x4a4a4a })
        );
        bunker.position.y = 2;
        base.add(bunker);
        
        // Вход
        const entrance = new THREE.Mesh(
            new THREE.BoxGeometry(4, 3, 1),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        entrance.position.set(0, 1.5, 6.5);
        base.add(entrance);
        
        // Флаг
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.1, 8, 8),
            new THREE.MeshPhongMaterial({ color: 0x666666 })
        );
        pole.position.set(6, 4, 0);
        base.add(pole);
        
        const flag = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 2),
            new THREE.MeshPhongMaterial({ color: color, side: THREE.DoubleSide })
        );
        flag.position.set(7.5, 7, 0);
        base.add(flag);
        
        // Мешки с песком
        for (let i = -3; i <= 3; i++) {
            const sandbag = new THREE.Mesh(
                new THREE.BoxGeometry(1.2, 0.4, 0.6),
                new THREE.MeshPhongMaterial({ color: 0xc2b280 })
            );
            sandbag.position.set(i * 1.3, 0.2, 8);
            base.add(sandbag);
            
            if (i % 2 === 0) {
                const sandbag2 = sandbag.clone();
                sandbag2.position.y = 0.6;
                base.add(sandbag2);
            }
        }
        
        return base;
    }
    
    createDecorations() {
        // Сгоревшие машины
        for (let i = 0; i < 12; i++) {
            const car = this.createBurnedCar();
            car.position.set(
                (Math.random() - 0.5) * 160,
                0,
                (Math.random() - 0.5) * 160
            );
            car.rotation.y = Math.random() * Math.PI * 2;
            this.game.scene.add(car);
        }
        
        // Бочки
        for (let i = 0; i < 25; i++) {
            const barrel = this.createBarrel();
            barrel.position.set(
                (Math.random() - 0.5) * 170,
                0,
                (Math.random() - 0.5) * 170
            );
            this.game.scene.add(barrel);
        }
        
        // Мусор и обломки
        for (let i = 0; i < 50; i++) {
            const trash = this.createTrash();
            trash.position.set(
                (Math.random() - 0.5) * 180,
                0,
                (Math.random() - 0.5) * 180
            );
            this.game.scene.add(trash);
        }
        
        // Противотанковые ежи
        for (let i = 0; i < 15; i++) {
            const hedge = this.createTankTrap();
            hedge.position.set(
                (Math.random() - 0.5) * 150,
                0,
                (Math.random() - 0.5) * 150
            );
            hedge.rotation.y = Math.random() * Math.PI;
            this.game.scene.add(hedge);
        }
        
        // Сломанные фонарные столбы
        for (let i = 0; i < 20; i++) {
            const lamp = this.createBrokenLampPost();
            lamp.position.set(
                (Math.random() - 0.5) * 170,
                0,
                (Math.random() - 0.5) * 170
            );
            this.game.scene.add(lamp);
        }
    }
    
    createBurnedCar() {
        const car = new THREE.Group();
        
        // Корпус
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(4, 1.2, 2),
            new THREE.MeshPhongMaterial({ color: 0x1a1a1a })
        );
        body.position.y = 0.8;
        car.add(body);
        
        // Кабина
        const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(2, 0.8, 1.8),
            new THREE.MeshPhongMaterial({ color: 0x0a0a0a })
        );
        cabin.position.set(-0.3, 1.6, 0);
        car.add(cabin);
        
        // Колёса (спущенные)
        const wheelGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.3, 12);
        const wheelMaterial = new THREE.MeshPhongMaterial({ color: 0x1a1a1a });
        
        const positions = [
            { x: 1.3, z: 0.9 },
            { x: 1.3, z: -0.9 },
            { x: -1.3, z: 0.9 },
            { x: -1.3, z: -0.9 }
        ];
        
        positions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(pos.x, 0.25, pos.z);
            car.add(wheel);
        });
        
        // Случайный наклон (перевёрнутая машина)
        if (Math.random() > 0.7) {
            car.rotation.z = Math.random() * 0.5 - 0.25;
            car.rotation.x = Math.random() * 0.3 - 0.15;
        }
        
        return car;
    }
    
    createBarrel() {
        const group = new THREE.Group();
        
        const colors = [0x2f4f2f, 0x8b0000, 0x4a4a4a, 0x3d3d1a];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        const barrel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.5, 1.1, 16),
            new THREE.MeshPhongMaterial({ color: color })
        );
        barrel.position.y = 0.55;
        
        // Иногда на боку
        if (Math.random() > 0.6) {
            barrel.rotation.z = Math.PI / 2;
            barrel.position.y = 0.45;
        }
        
        group.add(barrel);
        
        return group;
    }
    
    createTrash() {
        const types = ['box', 'plank', 'pipe', 'sheet'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        let mesh;
        const material = new THREE.MeshPhongMaterial({ 
            color: 0x3a3a3a + Math.random() * 0x202020 
        });
        
        switch(type) {
            case 'box':
                mesh = new THREE.Mesh(
                    new THREE.BoxGeometry(0.5 + Math.random() * 0.5, 0.3 + Math.random() * 0.3, 0.5 + Math.random() * 0.5),
                    material
                );
                mesh.position.y = 0.15;
                break;
            case 'plank':
                mesh = new THREE.Mesh(
                    new THREE.BoxGeometry(1 + Math.random(), 0.05, 0.15),
                    new THREE.MeshPhongMaterial({ color: 0x4a3020 })
                );
                mesh.position.y = 0.025;
                mesh.rotation.y = Math.random() * Math.PI;
                break;
            case 'pipe':
                mesh = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.08, 0.08, 1.5 + Math.random(), 8),
                    material
                );
                mesh.rotation.z = Math.PI / 2;
                mesh.position.y = 0.08;
                break;
            case 'sheet':
                mesh = new THREE.Mesh(
                    new THREE.BoxGeometry(1 + Math.random(), 0.02, 0.8 + Math.random()),
                    material
                );
                mesh.position.y = 0.01;
                mesh.rotation.set(Math.random() * 0.2, Math.random() * Math.PI, Math.random() * 0.2);
                break;
        }
        
        return mesh;
    }
    
    createTankTrap() {
        const trap = new THREE.Group();
        
        const beamMaterial = new THREE.MeshPhongMaterial({ color: 0x4a4a4a });
        
        // Три балки крест-накрест
        for (let i = 0; i < 3; i++) {
            const beam = new THREE.Mesh(
                new THREE.CylinderGeometry(0.1, 0.1, 2.5, 8),
                beamMaterial
            );
            beam.rotation.z = Math.PI / 4;
            beam.rotation.y = (i / 3) * Math.PI;
            beam.position.y = 0.8;
            trap.add(beam);
        }
        
        return trap;
    }
    
    createBrokenLampPost() {
        const post = new THREE.Group();
        
        const postMaterial = new THREE.MeshPhongMaterial({ color: 0x3a3a3a });
        
        // Столб (сломанный)
        const height = 2 + Math.random() * 3;
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.15, height, 8),
            postMaterial
        );
        pole.position.y = height / 2;
        
        // Наклон
        pole.rotation.x = (Math.random() - 0.5) * 0.4;
        pole.rotation.z = (Math.random() - 0.5) * 0.4;
        
        post.add(pole);
        
        return post;
    }
}