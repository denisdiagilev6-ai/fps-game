export class Network {
    constructor(game) {
        this.game = game;
        this.socket = null;
    }
    
    connect() {
        this.socket = io();
        
        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.socket.emit('join', { name: this.game.playerName });
        });
        
        this.socket.on('init', (data) => {
            this.game.initPlayer(data);
        });
        
        this.socket.on('playerJoined', (data) => {
            this.game.addPlayer(data.id, data);
        });
        
        this.socket.on('playerLeft', (id) => {
            this.game.removePlayer(id);
        });
        
        this.socket.on('gameState', (state) => {
            this.game.updateGameState(state);
        });
        
        this.socket.on('bulletFired', (data) => {
    if (data.playerId !== this.socket.id) {
        this.game.addBullet(data);
        
        // Анимация стрельбы у другого игрока
        const player = this.game.players.get(data.playerId);
        if (player) {
            player.triggerShootAnimation();
        }
    }
    this.game.weapon.playShootSound(data.weapon);
});
        
        this.socket.on('bulletHit', (data) => {
            this.game.bullets.delete(data.id);
        });
        
        this.socket.on('ammoUpdate', (data) => {
            if (this.game.localPlayer) {
                this.game.localPlayer.weapons[data.weapon].ammo = data.ammo;
                this.game.localPlayer.weapons[data.weapon].reserveAmmo = data.reserveAmmo;
                this.game.ui.updateAmmo(data.ammo, data.reserveAmmo);
            }
        });
        
       this.socket.on('reloadStart', (data) => {
    this.game.ui.showReloading(data.reloadTime);
    this.game.weapon.startReload(data.reloadTime);
});

this.socket.on('reloadComplete', (data) => {
    this.game.ui.hideReloading();
    this.game.weapon.endReload();
    
    if (this.game.localPlayer) {
        this.game.localPlayer.weapons[data.weapon].ammo = data.ammo;
        this.game.localPlayer.weapons[data.weapon].reserveAmmo = data.reserveAmmo;
        this.game.ui.updateAmmo(data.ammo, data.reserveAmmo);
    }
});
        
        this.socket.on('weaponSwitch', (data) => {
    console.log('Weapon switch received:', data);
    
    if (data.playerId === this.socket.id && this.game.localPlayer) {
        // Локальный игрок
        this.game.localPlayer.currentWeapon = data.weapon;
        this.game.weapon.switchWeapon(data.weapon);
        
        const weaponNames = ['Assault Rifle', 'SMG', 'Sniper Rifle', 'Shotgun', 'Pistol'];
        this.game.ui.updateWeaponName(weaponNames[data.weapon]);
        
        // Обновляем патроны
        const weapon = this.game.localPlayer.weapons[data.weapon];
        if (weapon) {
            this.game.ui.updateAmmo(weapon.ammo, weapon.reserveAmmo);
        }
    } else {
        // Другой игрок
        const player = this.game.players.get(data.playerId);
        if (player) {
            player.switchWeaponModel(data.weapon);
        }
    }
});
        
        this.socket.on('hit', (data) => {
            this.game.ui.showDamage();
        });
        
        this.socket.on('hitMarker', (data) => {
            this.game.ui.showHitMarker(data.headshot);
        });
        
        this.socket.on('playerKilled', (data) => {
            this.game.ui.addKillFeed(data);
            
            if (data.victimId === this.socket.id) {
                this.game.ui.showDeathScreen(data.killerName);
            }
        });
        
        this.socket.on('respawn', (data) => {
            if (this.game.localPlayer) {
                this.game.localPlayer.position = data.position;
                this.game.localPlayer.health = data.health;
                this.game.localPlayer.isDead = false;
                this.game.localPlayer.weapons = data.weapons;
                
                const weapon = data.weapons[this.game.localPlayer.currentWeapon];
                this.game.ui.updateAmmo(weapon.ammo, weapon.reserveAmmo);
                this.game.ui.updateHealth(data.health);
                this.game.ui.hideDeathScreen();
            }
        });
        
        this.socket.on('scoreUpdate', (scores) => {
            this.game.ui.updateScores(scores);
        });
        
        this.socket.on('chat', (data) => {
            this.game.ui.addChatMessage(data);
        });
        
        this.socket.on('gameOver', (data) => {
            this.game.ui.showGameOver(data);
        });
        
        this.socket.on('gameRestart', () => {
            this.game.ui.hideGameOver();
        });
    }
    
    sendInput(input) {
        if (this.socket) {
            this.socket.emit('playerInput', input);
        }
    }
    
    shoot(position, direction) {
        if (this.socket) {
            this.socket.emit('shoot', { position, direction });
        }
    }
    
    reload() {
        if (this.socket) {
            this.socket.emit('reload');
        }
    }
    
    switchWeapon(index) {
        if (this.socket) {
            this.socket.emit('switchWeapon', index);
        }
    }
    
    sendChat(message) {
        if (this.socket && message.trim()) {
            this.socket.emit('chat', message);
        }
    }
}