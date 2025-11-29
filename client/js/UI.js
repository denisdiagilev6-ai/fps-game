export class UI {
    constructor(game) {
        this.game = game;
        
        // Elements
        this.healthFill = document.getElementById('health-fill');
        this.healthText = document.getElementById('health-text');
        this.ammoCurrent = document.getElementById('ammo-current');
        this.ammoReserve = document.getElementById('ammo-reserve');
        this.weaponName = document.getElementById('weapon-name');
        this.scoreRed = document.getElementById('score-red');
        this.scoreBlue = document.getElementById('score-blue');
        this.killFeed = document.getElementById('kill-feed');
        this.chatMessages = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.damageOverlay = document.getElementById('damage-overlay');
        this.hitMarker = document.getElementById('hit-marker');
        this.reloadIndicator = document.getElementById('reload-indicator');
        this.deathScreen = document.getElementById('death-screen');
        this.killedBy = document.getElementById('killed-by');
        this.respawnTimer = document.getElementById('respawn-timer');
        this.fullScoreboard = document.getElementById('full-scoreboard');
        this.minimapCanvas = document.getElementById('minimap-canvas');
        this.minimapCtx = this.minimapCanvas.getContext('2d');
        
        this.chatOpen = false;
        this.setupChat();
        
        // Set minimap size
        this.minimapCanvas.width = 180;
        this.minimapCanvas.height = 180;
    }
    
    setupChat() {
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const message = this.chatInput.value.trim();
                if (message) {
                    this.game.network.sendChat(message);
                }
                this.closeChat();
            }
        });
        
        this.chatInput.addEventListener('keydown', (e) => {
            e.stopPropagation();
        });
    }
    
    openChat() {
        this.chatOpen = true;
        this.chatInput.style.display = 'block';
        this.chatInput.focus();
        document.exitPointerLock();
    }
    
    closeChat() {
        this.chatOpen = false;
        this.chatInput.style.display = 'none';
        this.chatInput.value = '';
    }
    
    updateHealth(health) {
        this.healthFill.style.width = health + '%';
        this.healthText.textContent = Math.max(0, Math.round(health));
        
        if (health <= 30) {
            this.healthFill.classList.add('low');
        } else {
            this.healthFill.classList.remove('low');
        }
    }
    
    updateAmmo(current, reserve) {
        this.ammoCurrent.textContent = current;
        this.ammoReserve.textContent = reserve;
        
        if (current <= 5) {
            this.ammoCurrent.classList.add('low');
        } else {
            this.ammoCurrent.classList.remove('low');
        }
    }
    
    updateWeaponName(name) {
    if (this.weaponName) {
        this.weaponName.textContent = name;
    }
}
    
    updateScores(scores) {
        this.scoreRed.textContent = scores.red;
        this.scoreBlue.textContent = scores.blue;
    }
    
    addKillFeed(data) {
        const entry = document.createElement('div');
        entry.className = 'kill-entry';
        
        const weapons = ['AR', 'SMG', 'Sniper', 'Shotgun', 'Pistol'];
        
        entry.innerHTML = `
            <span class="killer">${data.killerName}</span>
            <span class="weapon">[${weapons[data.weapon]}]</span>
            <span class="victim">${data.victimName}</span>
        `;
        
        this.killFeed.appendChild(entry);
        
        // Remove after 5 seconds
        setTimeout(() => {
            entry.remove();
        }, 5000);
        
        // Keep only last 5 entries
        while (this.killFeed.children.length > 5) {
            this.killFeed.removeChild(this.killFeed.firstChild);
        }
    }
    
    addChatMessage(data) {
        const message = document.createElement('div');
        message.className = 'chat-message';
        
        if (data.system) {
            message.classList.add('system');
            message.textContent = data.message;
        } else {
            message.innerHTML = `
                <span class="player-name ${data.team}">${data.name}:</span>
                <span class="text">${this.escapeHtml(data.message)}</span>
            `;
        }
        
        this.chatMessages.appendChild(message);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        
        // Remove old messages
        while (this.chatMessages.children.length > 20) {
            this.chatMessages.removeChild(this.chatMessages.firstChild);
        }
        
        // Auto-hide after 10 seconds if chat is not open
        if (!this.chatOpen) {
            setTimeout(() => {
                message.style.opacity = '0';
                setTimeout(() => message.remove(), 500);
            }, 10000);
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showDamage() {
        this.damageOverlay.style.opacity = '1';
        setTimeout(() => {
            this.damageOverlay.style.opacity = '0';
        }, 200);
    }
    
    showHitMarker(headshot) {
        this.hitMarker.classList.remove('hidden');
        if (headshot) {
            this.hitMarker.classList.add('headshot');
        } else {
            this.hitMarker.classList.remove('headshot');
        }
        
        setTimeout(() => {
            this.hitMarker.classList.add('hidden');
        }, 100);
    }
    
    showReloading(reloadTime) {
        this.reloadIndicator.classList.remove('hidden');
        
        const reloadBar = document.getElementById('reload-bar');
        reloadBar.style.animation = 'none';
        reloadBar.offsetHeight; // Trigger reflow
        reloadBar.style.animation = `reloadProgress ${reloadTime}ms linear`;
    }
    
    hideReloading() {
        this.reloadIndicator.classList.add('hidden');
    }
    
    showDeathScreen(killerName) {
        this.deathScreen.classList.remove('hidden');
        this.killedBy.textContent = killerName;
        
        let countdown = 5;
        this.respawnTimer.textContent = countdown;
        
        const timer = setInterval(() => {
            countdown--;
            this.respawnTimer.textContent = countdown;
            if (countdown <= 0) {
                clearInterval(timer);
            }
        }, 1000);
    }
    
    hideDeathScreen() {
        this.deathScreen.classList.add('hidden');
    }
    
    showScoreboard(show) {
        if (show) {
            this.fullScoreboard.classList.remove('hidden');
            this.updateFullScoreboard();
        } else {
            this.fullScoreboard.classList.add('hidden');
        }
    }
    
    updateFullScoreboard() {
        const redPlayers = document.getElementById('red-team-players');
        const bluePlayers = document.getElementById('blue-team-players');
        
        redPlayers.innerHTML = '<div class="player-row header"><span class="name">Name</span><span class="kills">K</span><span class="deaths">D</span></div>';
        bluePlayers.innerHTML = '<div class="player-row header"><span class="name">Name</span><span class="kills">K</span><span class="deaths">D</span></div>';
        
        // Add local player
        if (this.game.localPlayer) {
            const row = this.createPlayerRow(this.game.localPlayer);
            if (this.game.localPlayer.team === 'red') {
                redPlayers.appendChild(row);
            } else {
                bluePlayers.appendChild(row);
            }
        }
        
        // Add other players
        this.game.players.forEach(player => {
            const row = this.createPlayerRow(player);
            if (player.team === 'red') {
                redPlayers.appendChild(row);
            } else {
                bluePlayers.appendChild(row);
            }
        });
    }
    
    createPlayerRow(player) {
        const row = document.createElement('div');
        row.className = 'player-row';
        row.innerHTML = `
            <span class="name">${player.name}</span>
            <span class="kills">${player.kills || 0}</span>
            <span class="deaths">${player.deaths || 0}</span>
        `;
        return row;
    }
    
    showGameOver(data) {
        const overlay = document.createElement('div');
        overlay.id = 'game-over-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 300;
        `;
        
        const winnerColor = data.winner === 'RED' ? '#ff4444' : '#4444ff';
        
        overlay.innerHTML = `
            <h1 style="font-size: 4em; color: ${winnerColor}; margin-bottom: 20px;">
                ${data.winner} TEAM WINS!
            </h1>
            <p style="font-size: 2em; margin: 10px;">
                RED: ${data.scores.red} - BLUE: ${data.scores.blue}
            </p>
            <p style="font-size: 1.5em; color: #888; margin-top: 30px;">
                New match starting in 10 seconds...
            </p>
        `;
        
        document.body.appendChild(overlay);
    }
    
    hideGameOver() {
        const overlay = document.getElementById('game-over-overlay');
        if (overlay) {
            overlay.remove();
        }
    }
    
    updateMinimap() {
    const ctx = this.minimapCtx;
    const canvas = this.minimapCanvas;
    const scale = canvas.width / 200;
    
    // Clear
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw obstacles
    ctx.fillStyle = '#444';
    if (this.game.world && this.game.world.obstacles) {
        this.game.world.obstacles.forEach(obs => {
            const x = (obs.x + 100) * scale;
            const y = (obs.z + 100) * scale;
            const w = obs.width * scale;
            const h = obs.depth * scale;
            ctx.fillRect(x - w/2, y - h/2, w, h);
        });
    }
    
    // Draw spawn areas
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ff0000';
    ctx.beginPath();
    ctx.arc((-80 + 100) * scale, (-80 + 100) * scale, 15 * scale, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#0000ff';
    ctx.beginPath();
    ctx.arc((80 + 100) * scale, (80 + 100) * scale, 15 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    
    // Draw other players
    this.game.players.forEach(player => {
        if (player.isDead) return;
        
        const x = (player.position.x + 100) * scale;
        const y = (player.position.z + 100) * scale;
        
        ctx.fillStyle = player.team === 'red' ? '#ff4444' : '#4444ff';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Draw local player
    if (this.game.localPlayer && !this.game.localPlayer.isDead) {
        const x = (this.game.localPlayer.position.x + 100) * scale;
        const y = (this.game.localPlayer.position.z + 100) * scale;
        
        // Player dot
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Direction indicator
        const angle = this.game.rotation.y;
        const dirX = Math.sin(angle) * 10;
        const dirY = -Math.cos(angle) * 10;
        
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dirX, y + dirY);
        ctx.stroke();
    }
    
    // Border
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
    }
}