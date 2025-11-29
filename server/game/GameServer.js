const Player = require('./Player');
const Bullet = require('./Bullet');
const { v4: uuidv4 } = require('uuid');

class GameServer {
    constructor(io) {
        this.io = io;
        this.players = new Map();
        this.bullets = new Map();
        this.teams = { red: [], blue: [] };
        this.scores = { red: 0, blue: 0 };
        this.tickRate = 60;
        this.mapSize = { width: 200, height: 50, depth: 200 };
        
        // Spawn points
        this.spawnPoints = {
            red: [
                { x: -80, y: 2, z: -80 },
                { x: -70, y: 2, z: -85 },
                { x: -85, y: 2, z: -70 }
            ],
            blue: [
                { x: 80, y: 2, z: 80 },
                { x: 70, y: 2, z: 85 },
                { x: 85, y: 2, z: 70 }
            ]
        };
        
        // Map obstacles for collision
        this.obstacles = this.generateObstacles();
        
        // Start game loop
        this.lastUpdate = Date.now();
        setInterval(() => this.update(), 1000 / this.tickRate);
        
        // Broadcast state
        setInterval(() => this.broadcastState(), 1000 / 30);
    }
    
    generateObstacles() {
        const obstacles = [];
        
        // Buildings
        for (let i = 0; i < 15; i++) {
            obstacles.push({
                x: (Math.random() - 0.5) * 160,
                y: 0,
                z: (Math.random() - 0.5) * 160,
                width: 10 + Math.random() * 10,
                height: 10 + Math.random() * 20,
                depth: 10 + Math.random() * 10,
                type: 'building'
            });
        }
        
        // Crates
        for (let i = 0; i < 30; i++) {
            obstacles.push({
                x: (Math.random() - 0.5) * 180,
                y: 0,
                z: (Math.random() - 0.5) * 180,
                width: 2,
                height: 2,
                depth: 2,
                type: 'crate'
            });
        }
        
        // Walls
        for (let i = 0; i < 10; i++) {
            obstacles.push({
                x: (Math.random() - 0.5) * 150,
                y: 0,
                z: (Math.random() - 0.5) * 150,
                width: Math.random() > 0.5 ? 20 : 1,
                height: 3,
                depth: Math.random() > 0.5 ? 1 : 20,
                type: 'wall'
            });
        }
        
        return obstacles;
    }
    
    addPlayer(socket, data) {
        // Assign team with fewer players
        const team = this.teams.red.length <= this.teams.blue.length ? 'red' : 'blue';
        const spawnPoint = this.getSpawnPoint(team);
        
        const player = new Player(socket.id, data.name, team, spawnPoint);
        this.players.set(socket.id, player);
        this.teams[team].push(socket.id);
        
        // Send initial data to player
        socket.emit('init', {
            id: socket.id,
            player: player.serialize(),
            players: this.getPlayersData(),
            obstacles: this.obstacles,
            scores: this.scores,
            mapSize: this.mapSize
        });
        
        // Notify others
        socket.broadcast.emit('playerJoined', player.serialize());
        
        this.io.emit('chat', {
            system: true,
            message: `${data.name} joined team ${team.toUpperCase()}`
        });
    }
    
    getSpawnPoint(team) {
        const points = this.spawnPoints[team];
        const point = points[Math.floor(Math.random() * points.length)];
        return { ...point };
    }
    
    removePlayer(playerId) {
        const player = this.players.get(playerId);
        if (!player) return;
        
        this.teams[player.team] = this.teams[player.team].filter(id => id !== playerId);
        this.players.delete(playerId);
        
        this.io.emit('playerLeft', playerId);
        this.io.emit('chat', {
            system: true,
            message: `${player.name} left the game`
        });
    }
    
    handleInput(playerId, input) {
        const player = this.players.get(playerId);
        if (!player || player.isDead) return;
        
        player.input = input;
    }
    
    handleShoot(playerId, data) {
        const player = this.players.get(playerId);
        if (!player || player.isDead) return;
        
        const weapon = player.weapons[player.currentWeapon];
        if (weapon.ammo <= 0 || weapon.isReloading) return;
        
        // Check fire rate
        const now = Date.now();
        if (now - weapon.lastFired < weapon.fireRate) return;
        
        weapon.ammo--;
        weapon.lastFired = now;
        
        // Create bullet
        const bulletId = uuidv4();
        const bullet = new Bullet(
            bulletId,
            playerId,
            player.team,
            data.position,
            data.direction,
            weapon.damage,
            weapon.bulletSpeed
        );
        this.bullets.set(bulletId, bullet);
        
        // Notify all players
        this.io.emit('bulletFired', {
            id: bulletId,
            playerId: playerId,
            position: data.position,
            direction: data.direction,
            weapon: player.currentWeapon
        });
        
        // Update player ammo
        this.io.to(playerId).emit('ammoUpdate', {
            weapon: player.currentWeapon,
            ammo: weapon.ammo,
            reserveAmmo: weapon.reserveAmmo
        });
    }
    
    handleReload(playerId) {
        const player = this.players.get(playerId);
        if (!player || player.isDead) return;
        
        const weapon = player.weapons[player.currentWeapon];
        if (weapon.isReloading || weapon.reserveAmmo <= 0) return;
        if (weapon.ammo >= weapon.maxAmmo) return;
        
        weapon.isReloading = true;
        
        this.io.to(playerId).emit('reloadStart', {
            weapon: player.currentWeapon,
            reloadTime: weapon.reloadTime
        });
        
        setTimeout(() => {
            if (!this.players.has(playerId)) return;
            
            const needed = weapon.maxAmmo - weapon.ammo;
            const available = Math.min(needed, weapon.reserveAmmo);
            weapon.ammo += available;
            weapon.reserveAmmo -= available;
            weapon.isReloading = false;
            
            this.io.to(playerId).emit('reloadComplete', {
                weapon: player.currentWeapon,
                ammo: weapon.ammo,
                reserveAmmo: weapon.reserveAmmo
            });
        }, weapon.reloadTime);
    }
    
    handleWeaponSwitch(playerId, weaponIndex) {
        const player = this.players.get(playerId);
        if (!player || player.isDead) return;
        if (weaponIndex < 0 || weaponIndex >= player.weapons.length) return;
        
        player.currentWeapon = weaponIndex;
        
        this.io.emit('weaponSwitch', {
            playerId: playerId,
            weapon: weaponIndex
        });
    }
    
    handleChat(playerId, message) {
        const player = this.players.get(playerId);
        if (!player) return;
        
        this.io.emit('chat', {
            playerId: playerId,
            name: player.name,
            team: player.team,
            message: message.substring(0, 100)
        });
    }
    
    update() {
        const now = Date.now();
        const delta = (now - this.lastUpdate) / 1000;
        this.lastUpdate = now;
        
        // Update players
        this.players.forEach((player, id) => {
            if (player.isDead) {
                // Respawn timer
                if (now - player.deathTime > 5000) {
                    this.respawnPlayer(id);
                }
                return;
            }
            
            this.updatePlayer(player, delta);
        });
        
        // Update bullets
        this.bullets.forEach((bullet, id) => {
            bullet.update(delta);
            
            // Check bullet lifetime
            if (bullet.distance > 500) {
                this.bullets.delete(id);
                return;
            }
            
            // Check collision with players
            this.players.forEach((player, playerId) => {
                if (player.isDead || player.team === bullet.team) return;
                
                if (this.checkBulletPlayerCollision(bullet, player)) {
                    this.handleHit(bullet, player, playerId);
                    this.bullets.delete(id);
                }
            });
            
            // Check collision with obstacles
            if (this.checkBulletObstacleCollision(bullet)) {
                this.bullets.delete(id);
                this.io.emit('bulletHit', { id: id, type: 'obstacle' });
            }
        });
    }
    
    updatePlayer(player, delta) {
    const input = player.input;
    if (!input) return;
    
    // Calculate movement
    const speed = input.sprint ? player.sprintSpeed : player.speed;
    
    // Направление движения относительно камеры
    let moveX = 0;
    let moveZ = 0;
    
    // Получаем направление взгляда
    const yaw = input.rotation; // Угол поворота камеры по Y
    
    // Вперёд/назад - двигаемся в направлении взгляда
    if (input.forward) {
        moveX -= Math.sin(yaw);
        moveZ -= Math.cos(yaw);
    }
    if (input.backward) {
        moveX += Math.sin(yaw);
        moveZ += Math.cos(yaw);
    }
    
    // Влево/вправо - двигаемся перпендикулярно направлению взгляда
    if (input.left) {
        moveX -= Math.cos(yaw);
        moveZ += Math.sin(yaw);
    }
    if (input.right) {
        moveX += Math.cos(yaw);
        moveZ -= Math.sin(yaw);
    }
    
    // Нормализация диагонального движения
    const length = Math.sqrt(moveX * moveX + moveZ * moveZ);
    if (length > 0) {
        moveX = (moveX / length) * speed * delta;
        moveZ = (moveZ / length) * speed * delta;
    }
    
    // Новая позиция
    const newX = player.position.x + moveX;
    const newZ = player.position.z + moveZ;
    
    // Проверка границ карты
    const halfMap = this.mapSize.width / 2 - 2;
    
    // Проверка коллизий с препятствиями
    let canMoveX = true;
    let canMoveZ = true;
    
    const testPosX = { x: newX, y: player.position.y, z: player.position.z };
    const testPosZ = { x: player.position.x, y: player.position.y, z: newZ };
    
    this.obstacles.forEach(obs => {
        if (this.checkPlayerObstacleCollisionAt(testPosX, obs)) {
            canMoveX = false;
        }
        if (this.checkPlayerObstacleCollisionAt(testPosZ, obs)) {
            canMoveZ = false;
        }
    });
    
    // Применяем движение с учётом коллизий
    if (canMoveX) {
        player.position.x = Math.max(-halfMap, Math.min(halfMap, newX));
    }
    if (canMoveZ) {
        player.position.z = Math.max(-halfMap, Math.min(halfMap, newZ));
    }
    
    // Update rotation
    player.rotation = input.rotation;
    player.pitch = input.pitch;
    
    // Handle jumping
    if (input.jump && player.isGrounded) {
        player.velocityY = player.jumpForce;
        player.isGrounded = false;
    }
    
    // Apply gravity
    player.velocityY -= 30 * delta;
    player.position.y += player.velocityY * delta;
    
    // Ground check
    if (player.position.y <= 2) {
        player.position.y = 2;
        player.velocityY = 0;
        player.isGrounded = true;
    }
}

checkPlayerObstacleCollisionAt(position, obstacle) {
    const px = position.x;
    const pz = position.z;
    const pr = 1; // Player radius
    
    const ox = obstacle.x;
    const oz = obstacle.z;
    const hw = obstacle.width / 2 + pr;
    const hd = obstacle.depth / 2 + pr;
    
    return px > ox - hw && px < ox + hw &&
           pz > oz - hd && pz < oz + hd;
}
    
    checkPlayerObstacleCollision(player, obstacle) {
        const px = player.position.x;
        const pz = player.position.z;
        const pr = 1; // Player radius
        
        const ox = obstacle.x;
        const oz = obstacle.z;
        const hw = obstacle.width / 2;
        const hd = obstacle.depth / 2;
        
        return px + pr > ox - hw && px - pr < ox + hw &&
               pz + pr > oz - hd && pz - pr < oz + hd;
    }
    
    checkBulletPlayerCollision(bullet, player) {
    const dx = bullet.position.x - player.position.x;
    const dy = bullet.position.y - player.position.y;
    const dz = bullet.position.z - player.position.z;
    
    // Проверяем по отдельности для более точного хитбокса
    const horizontalDist = Math.sqrt(dx * dx + dz * dz);
    
    // Хитбокс: ширина 1.2, высота 4.0 (увеличенная модель)
    const hitWidth = 1.2;
    const hitHeight = 4.0;
    
    // Проверяем горизонтальное расстояние
    if (horizontalDist > hitWidth) return false;
    
    // Проверяем вертикальное расстояние (от ног до головы)
    // player.position.y - это примерно центр игрока
    const playerBottom = player.position.y - 2;
    const playerTop = player.position.y + 2;
    
    if (bullet.position.y < playerBottom || bullet.position.y > playerTop) return false;
    
    return true;
}
    
    checkBulletObstacleCollision(bullet) {
        for (const obs of this.obstacles) {
            const bx = bullet.position.x;
            const by = bullet.position.y;
            const bz = bullet.position.z;
            
            if (bx > obs.x - obs.width/2 && bx < obs.x + obs.width/2 &&
                by > obs.y && by < obs.y + obs.height &&
                bz > obs.z - obs.depth/2 && bz < obs.z + obs.depth/2) {
                return true;
            }
        }
        return false;
    }
    
    handleHit(bullet, player, playerId) {
    const shooter = this.players.get(bullet.ownerId);
    
    // Хедшот если пуля выше уровня плеч
    // player.position.y + 1.5 - это примерно уровень головы
    const headLevel = player.position.y + 1.2;
    const isHeadshot = bullet.position.y > headLevel;
    
    let damage = bullet.damage;
    if (isHeadshot) {
        damage *= 2; // Хедшот - двойной урон
    }
    
    player.health -= damage;
    
    this.io.to(playerId).emit('hit', { damage: damage });
    
    if (shooter) {
        this.io.to(bullet.ownerId).emit('hitMarker', {
            headshot: isHeadshot
        });
    }
    
    if (player.health <= 0) {
        this.handleKill(bullet.ownerId, playerId);
    }
}
    
    handleKill(killerId, victimId) {
        const killer = this.players.get(killerId);
        const victim = this.players.get(victimId);
        
        if (!victim) return;
        
        victim.isDead = true;
        victim.deathTime = Date.now();
        victim.deaths++;
        
        if (killer) {
            killer.kills++;
            this.scores[killer.team]++;
        }
        
        this.io.emit('playerKilled', {
            killerId: killerId,
            killerName: killer ? killer.name : 'Unknown',
            victimId: victimId,
            victimName: victim.name,
            weapon: killer ? killer.currentWeapon : 0
        });
        
        this.io.emit('scoreUpdate', this.scores);
        
        // Check win condition
        if (this.scores.red >= 50 || this.scores.blue >= 50) {
            this.endGame();
        }
    }
    
    respawnPlayer(playerId) {
        const player = this.players.get(playerId);
        if (!player) return;
        
        const spawnPoint = this.getSpawnPoint(player.team);
        player.position = spawnPoint;
        player.health = 100;
        player.isDead = false;
        player.velocityY = 0;
        
        // Reset ammo
        player.weapons.forEach(w => {
            w.ammo = w.maxAmmo;
            w.reserveAmmo = w.maxReserve;
            w.isReloading = false;
        });
        
        this.io.to(playerId).emit('respawn', {
            position: player.position,
            health: player.health,
            weapons: player.weapons
        });
    }
    
    endGame() {
        const winner = this.scores.red > this.scores.blue ? 'RED' : 'BLUE';
        
        this.io.emit('gameOver', {
            winner: winner,
            scores: this.scores
        });
        
        // Reset after 10 seconds
        setTimeout(() => {
            this.scores = { red: 0, blue: 0 };
            this.players.forEach((player, id) => {
                player.kills = 0;
                player.deaths = 0;
                this.respawnPlayer(id);
            });
            this.io.emit('gameRestart');
        }, 10000);
    }
    
    broadcastState() {
        const state = {
            players: {},
            bullets: []
        };
        
        this.players.forEach((player, id) => {
            state.players[id] = {
                position: player.position,
                rotation: player.rotation,
                pitch: player.pitch,
                health: player.health,
                isDead: player.isDead,
                currentWeapon: player.currentWeapon
            };
        });
        
        this.bullets.forEach((bullet, id) => {
            state.bullets.push({
                id: id,
                position: bullet.position
            });
        });
        
        this.io.emit('gameState', state);
    }
    
    getPlayersData() {
        const data = {};
        this.players.forEach((player, id) => {
            data[id] = player.serialize();
        });
        return data;
    }
}

module.exports = GameServer;