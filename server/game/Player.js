class Player {
    constructor(id, name, team, spawnPoint) {
        this.id = id;
        this.name = name;
        this.team = team;
        
        this.position = { ...spawnPoint };
        this.rotation = 0;
        this.pitch = 0;
        this.velocityY = 0;
        
        this.health = 100;
        this.isDead = false;
        this.deathTime = 0;
        
        this.kills = 0;
        this.deaths = 0;
        
        this.speed = 15;
        this.sprintSpeed = 25;
        this.jumpForce = 10;
        this.isGrounded = true;
        
        this.currentWeapon = 0;
        this.weapons = [
            {
                name: 'Assault Rifle',
                damage: 25,
                fireRate: 100,
                bulletSpeed: 200,
                ammo: 30,
                maxAmmo: 30,
                reserveAmmo: 120,
                maxReserve: 120,
                reloadTime: 2000,
                isReloading: false,
                lastFired: 0
            },
            {
                name: 'SMG',
                damage: 18,
                fireRate: 70,
                bulletSpeed: 180,
                ammo: 35,
                maxAmmo: 35,
                reserveAmmo: 140,
                maxReserve: 140,
                reloadTime: 1800,
                isReloading: false,
                lastFired: 0
            },
            {
                name: 'Sniper',
                damage: 100,
                fireRate: 1500,
                bulletSpeed: 400,
                ammo: 5,
                maxAmmo: 5,
                reserveAmmo: 20,
                maxReserve: 20,
                reloadTime: 3000,
                isReloading: false,
                lastFired: 0
            },
            {
                name: 'Shotgun',
                damage: 15,
                fireRate: 800,
                bulletSpeed: 150,
                ammo: 8,
                maxAmmo: 8,
                reserveAmmo: 32,
                maxReserve: 32,
                reloadTime: 2500,
                isReloading: false,
                lastFired: 0,
                pellets: 8
            },
            {
                name: 'Pistol',
                damage: 30,
                fireRate: 300,
                bulletSpeed: 160,
                ammo: 12,
                maxAmmo: 12,
                reserveAmmo: 48,
                maxReserve: 48,
                reloadTime: 1500,
                isReloading: false,
                lastFired: 0
            }
        ];
        
        this.input = null;
    }
    
    serialize() {
        return {
            id: this.id,
            name: this.name,
            team: this.team,
            position: this.position,
            rotation: this.rotation,
            pitch: this.pitch,
            health: this.health,
            isDead: this.isDead,
            kills: this.kills,
            deaths: this.deaths,
            currentWeapon: this.currentWeapon,
            weapons: this.weapons.map(w => ({
                name: w.name,
                ammo: w.ammo,
                reserveAmmo: w.reserveAmmo
            }))
        };
    }
}

module.exports = Player;