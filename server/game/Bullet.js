class Bullet {
    constructor(id, ownerId, team, position, direction, damage, speed) {
        this.id = id;
        this.ownerId = ownerId;
        this.team = team;
        this.position = { ...position };
        this.direction = { ...direction };
        this.damage = damage;
        this.speed = speed;
        this.distance = 0;
    }
    
    update(delta) {
        const move = this.speed * delta;
        this.position.x += this.direction.x * move;
        this.position.y += this.direction.y * move;
        this.position.z += this.direction.z * move;
        this.distance += move;
    }
}

module.exports = Bullet;