import * as THREE from 'three';

export class Track {
  constructor(scene) {
    this.scene = scene;
    this.segments = [];
    this.obstacles = [];
    this.collectibles = [];
    
    this.trackWidth = 10;
    this.segmentLength = 50;
    
    this.colors = [0xff00ff, 0x00ffff, 0x9900ff];
    
    this.material = new THREE.MeshStandardMaterial({
      color: 0x111111,
      wireframe: true,
      emissive: 0xff00ff,
      emissiveIntensity: 0.2
    });

    // Dodge-only tall rock pillar (red/crimson neon glow)
    this.dodgeRockMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a1420,
      emissive: 0xff1744,
      emissiveIntensity: 0.45,
      roughness: 0.9,
      metalness: 0.15,
      flatShading: true
    });
    this.dodgeEdgeMaterial = new THREE.LineBasicMaterial({
      color: 0xff5252,
      transparent: true,
      opacity: 0.85
    });

    // Jump-only full-width low rock ridge (amber/orange neon glow)
    this.jumpRockMaterial = new THREE.MeshStandardMaterial({
      color: 0x2b1d0e,
      emissive: 0xff8800,
      emissiveIntensity: 0.55,
      roughness: 0.85,
      metalness: 0.2,
      flatShading: true
    });
    this.jumpEdgeMaterial = new THREE.LineBasicMaterial({
      color: 0xffbb33,
      transparent: true,
      opacity: 0.9
    });

    this.colMaterial = new THREE.MeshStandardMaterial({
      color: 0xffff00,
      emissive: 0xffff00,
      emissiveIntensity: 0.8
    });
    
    // Init initial segments
    for (let i = 0; i < 5; i++) {
      this.createSegment(-i * this.segmentLength);
    }
  }

  // Create a displaced low-poly geometry that looks like jagged rock
  createRockGeometry(radius, detail, scaleX, scaleY, scaleZ, ruggedness = 0.28) {
    const geo = new THREE.DodecahedronGeometry(radius, detail);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    // Deterministic-feeling per-vertex displacement keyed by approximate vertex position
    // so shared vertices at the same position move together (no cracks!)
    const offsets = new Map();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const key = `${Math.round(v.x * 100)},${Math.round(v.y * 100)},${Math.round(v.z * 100)}`;
      let factor = offsets.get(key);
      if (factor === undefined) {
        factor = 1 + (Math.random() - 0.5) * 2 * ruggedness;
        offsets.set(key, factor);
      }
      v.multiplyScalar(factor);
      v.set(v.x * scaleX, v.y * scaleY, v.z * scaleZ);
      pos.setXYZ(i, v.x, v.y, v.z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  createSegment(zOffset) {
    // Ground
    const geo = new THREE.PlaneGeometry(this.trackWidth, this.segmentLength, 10, 20);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, this.material);
    mesh.position.z = zOffset;
    this.scene.add(mesh);
    this.segments.push(mesh);

    // Grid lines (retro feel)
    const edges = new THREE.EdgesGeometry(geo);
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff00ff, transparent: true, opacity: 0.3 });
    const lines = new THREE.LineSegments(edges, lineMaterial);
    mesh.add(lines);

    // Leave first segment clear for a runway
    if (zOffset <= -50) {
      this.populateSegment(zOffset);
    }
  }

  // Spawn spaced rows mixing full-width jump barriers and dodge-only tall rock pillars
  populateSegment(zOffset) {
    const slotOffsets = [-16, 0, 16];

    slotOffsets.forEach((slotZ) => {
      const zPos = zOffset + slotZ;
      const roll = Math.random();

      if (roll < 0.38) {
        // Full-width low rock barrier (JUMP ONLY)
        this.spawnJumpBarrier(zPos);
        // Optional collectible floating above the barrier as a reward
        if (Math.random() > 0.45) {
          this.spawnCollectible(zPos, (Math.random() - 0.5) * (this.trackWidth - 3), 2.3);
        }
      } else {
        // Dodge-only tall rock monolith(s) leaving at least one wide open lane
        const lanes = [-3.3, 0, 3.3];
        const openLaneIndex = Math.floor(Math.random() * lanes.length);
        const doublePillar = Math.random() < 0.42;

        if (doublePillar) {
          lanes.forEach((laneX, idx) => {
            if (idx !== openLaneIndex) {
              this.spawnDodgeRock(laneX, zPos);
            }
          });
          if (Math.random() > 0.45) {
            this.spawnCollectible(zPos, lanes[openLaneIndex], 0.7);
          }
        } else {
          const rockLaneIndex = (openLaneIndex + 1 + Math.floor(Math.random() * 2)) % lanes.length;
          this.spawnDodgeRock(lanes[rockLaneIndex], zPos);
          if (Math.random() > 0.55) {
            this.spawnCollectible(zPos, lanes[openLaneIndex], 0.7);
          }
        }
      }
    });
  }

  // Low rock ridge spanning the entire width of the track — must be jumped over
  spawnJumpBarrier(zPos) {
    const group = new THREE.Group();
    group.userData.type = 'jump';

    // Core ridge bar spanning full track width (height ~1.05, comfortably jumpable)
    const numChunks = 7;
    const step = this.trackWidth / (numChunks - 1);
    for (let i = 0; i < numChunks; i++) {
      const x = -this.trackWidth / 2 + i * step;
      const chunkGeo = this.createRockGeometry(0.62, 0, 1.45, 0.92, 0.85, 0.22);
      const chunk = new THREE.Mesh(chunkGeo, this.jumpRockMaterial);
      chunk.position.set(x, 0.48, (Math.random() - 0.5) * 0.25);
      chunk.rotation.y = Math.random() * Math.PI;
      group.add(chunk);

      const edges = new THREE.EdgesGeometry(chunkGeo);
      chunk.add(new THREE.LineSegments(edges, this.jumpEdgeMaterial));
    }

    // Solid low connecting spine so there are no gaps to slip through laterally
    const spineGeo = new THREE.BoxGeometry(this.trackWidth + 0.4, 0.9, 0.85);
    const spine = new THREE.Mesh(spineGeo, this.jumpRockMaterial);
    spine.position.set(0, 0.45, 0);
    group.add(spine);

    const spineEdges = new THREE.EdgesGeometry(spineGeo);
    spine.add(new THREE.LineSegments(spineEdges, this.jumpEdgeMaterial));

    // Clamp top height of jump barrier visually & physically
    group.position.set(0, 0, zPos);
    this.scene.add(group);
    this.obstacles.push(group);
  }

  // Tall jagged rock pillar blocking one lane — too tall to jump, must be dodged
  spawnDodgeRock(xPos, zPos) {
    const group = new THREE.Group();
    group.userData.type = 'dodge';

    // Main tall jagged spire (height ~4.8 units, well above player max jump height ~3.3)
    const spireGeo = this.createRockGeometry(1.15, 0, 0.95, 2.25, 0.9, 0.26);
    const spire = new THREE.Mesh(spireGeo, this.dodgeRockMaterial);
    spire.position.set(0, 2.35, 0);
    spire.rotation.y = Math.random() * Math.PI;
    group.add(spire);

    const spireEdges = new THREE.EdgesGeometry(spireGeo);
    spire.add(new THREE.LineSegments(spireEdges, this.dodgeEdgeMaterial));

    // Smaller base boulders clustered around the spire
    for (let i = 0; i < 2; i++) {
      const boulderGeo = this.createRockGeometry(0.65, 0, 1.0, 0.85, 0.95, 0.3);
      const boulder = new THREE.Mesh(boulderGeo, this.dodgeRockMaterial);
      const side = i === 0 ? -1 : 1;
      boulder.position.set(side * 0.65, 0.48, (Math.random() - 0.5) * 0.45);
      boulder.rotation.set(Math.random() * 0.4, Math.random() * Math.PI, Math.random() * 0.3);
      group.add(boulder);

      const boulderEdges = new THREE.EdgesGeometry(boulderGeo);
      boulder.add(new THREE.LineSegments(boulderEdges, this.dodgeEdgeMaterial));
    }

    group.position.set(xPos, 0, zPos);
    this.scene.add(group);
    this.obstacles.push(group);
  }

  spawnCollectible(zPos, xPos = null, yPos = 0.7) {
    const geo = new THREE.OctahedronGeometry(0.5);
    const mesh = new THREE.Mesh(geo, this.colMaterial);
    
    const finalX = xPos !== null ? xPos : (Math.random() - 0.5) * (this.trackWidth - 2);
    mesh.position.set(finalX, yPos, zPos);
    this.scene.add(mesh);
    this.collectibles.push({ mesh, active: true });
  }

  disposeObject(obj) {
    obj.traverse((child) => {
      if (child.geometry) {
        child.geometry.dispose();
      }
    });
  }

  update(playerZ, elapsedTime) {
    // Recycle segments that are behind the player
    const firstSegment = this.segments[0];
    if (playerZ < firstSegment.position.z - this.segmentLength) {
      // Move this segment to the front
      const lastSegmentZ = this.segments[this.segments.length - 1].position.z;
      
      // Clean up old obstacles/collectibles on this segment
      this.cleanupEntities(playerZ);
      
      firstSegment.position.z = lastSegmentZ - this.segmentLength;
      this.segments.push(this.segments.shift());
      
      // Spawn new stuff on recycled segment
      if (elapsedTime > 1) {
        this.populateSegment(firstSegment.position.z);
      }
    }

    // Animate collectibles
    this.collectibles.forEach(col => {
      if (col.active) {
        col.mesh.rotation.y += 0.05;
        col.mesh.rotation.x += 0.05;
      }
    });
  }

  cleanupEntities(playerZ) {
    // Remove obstacles that are far behind the player (player moves in negative Z)
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      if (obs.position.z > playerZ + 20) {
        this.scene.remove(obs);
        this.disposeObject(obs);
        this.obstacles.splice(i, 1);
      }
    }
    // Remove collectibles that are far behind the player
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const col = this.collectibles[i];
      if (col.mesh.position.z > playerZ + 20) {
        this.scene.remove(col.mesh);
        this.disposeObject(col.mesh);
        this.collectibles.splice(i, 1);
      }
    }
  }

  reset() {
    this.obstacles.forEach(o => {
      this.scene.remove(o);
      this.disposeObject(o);
    });
    this.collectibles.forEach(c => {
      this.scene.remove(c.mesh);
      this.disposeObject(c.mesh);
    });
    this.obstacles = [];
    this.collectibles = [];
    
    this.segments.forEach((seg, i) => {
      const zOffset = -i * this.segmentLength;
      seg.position.z = zOffset;
      
      // Respawn initial obstacles for the new run
      if (zOffset <= -50) {
        this.populateSegment(zOffset);
      }
    });
  }
}
