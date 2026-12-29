import * as THREE from 'three';

export class Player {
  constructor(scene) {
    this.scene = scene;
    
    // Create spaceship mesh (sleek crystal shape)
    const geometry = new THREE.IcosahedronGeometry(0.7, 0);
    geometry.scale(1, 0.5, 1.5);
    
    const material = new THREE.MeshStandardMaterial({ 
      color: 0x000000,
      emissive: 0x000000,
      metalness: 0.8,
      roughness: 0.2
    });
    
    this.mesh = new THREE.Mesh(geometry, material);
    
    // Add neon wireframe overlay
    const wireframeGeo = new THREE.EdgesGeometry(geometry);
    const wireframeMat = new THREE.LineBasicMaterial({ color: 0x00ffff, linewidth: 2 });
    const wireframe = new THREE.LineSegments(wireframeGeo, wireframeMat);
    this.mesh.add(wireframe);
    this.mesh.position.set(0, 0.5, 5); // Start position
    this.scene.add(this.mesh);

    this.groundY = 0.5;
    this.velocityY = 0;
    this.jumpForce = 13.5;
    this.gravity = 32;
    this.isGrounded = true;

    this.speed = 10;
    this.lateralSpeed = 15;
    this.velocity = new THREE.Vector3(0, 0, -this.speed);
    
    // Create engine trail
    this.createTrail();
  }

  createTrail() {
    // Simple particle system or trailing effect could go here
    // For now we just add a point light to the ship
    this.light = new THREE.PointLight(0x00ffff, 1, 10);
    this.light.position.set(0, 0, 1);
    this.mesh.add(this.light);
  }

  update(deltaTime, input) {
    // Forward movement (increasing speed over time)
    this.speed += deltaTime * 0.2;
    this.velocity.z = -this.speed;

    // Lateral movement (dodging)
    if (input.keys.left) {
      this.mesh.position.x -= this.lateralSpeed * deltaTime;
      this.mesh.rotation.z = Math.min(this.mesh.rotation.z + deltaTime * 6, 0.55);
    } else if (input.keys.right) {
      this.mesh.position.x += this.lateralSpeed * deltaTime;
      this.mesh.rotation.z = Math.max(this.mesh.rotation.z - deltaTime * 6, -0.55);
    } else {
      // return to center rotation
      this.mesh.rotation.z -= this.mesh.rotation.z * deltaTime * 6;
    }

    // Clamp position to track width
    const trackLimit = 4.2;
    if (this.mesh.position.x > trackLimit) this.mesh.position.x = trackLimit;
    if (this.mesh.position.x < -trackLimit) this.mesh.position.x = -trackLimit;

    // Jump input
    if (this.isGrounded && (input.consumeJump() || input.keys.jump)) {
      this.velocityY = this.jumpForce;
      this.isGrounded = false;
    }

    // Vertical physics
    if (!this.isGrounded) {
      this.velocityY -= this.gravity * deltaTime;
      this.mesh.position.y += this.velocityY * deltaTime;

      // Tilt pitch slightly with vertical velocity
      const targetPitch = THREE.MathUtils.clamp(this.velocityY * 0.03, -0.3, 0.35);
      this.mesh.rotation.x += (targetPitch - this.mesh.rotation.x) * Math.min(deltaTime * 10, 1);

      if (this.mesh.position.y <= this.groundY) {
        this.mesh.position.y = this.groundY;
        this.velocityY = 0;
        this.isGrounded = true;
      }
    } else {
      this.mesh.rotation.x -= this.mesh.rotation.x * Math.min(deltaTime * 10, 1);
    }

    // Apply forward velocity
    this.mesh.position.addScaledVector(this.velocity, deltaTime);
  }

  reset() {
    this.mesh.position.set(0, this.groundY, 5);
    this.velocityY = 0;
    this.isGrounded = true;
    this.speed = 10;
    this.velocity.z = -this.speed;
    this.mesh.rotation.set(0, 0, 0);
  }
}
