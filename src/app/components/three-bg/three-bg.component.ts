import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ElementRef,
  ViewChild,
  NgZone,
  HostListener,
} from "@angular/core";
import * as THREE from "three";

@Component({
  selector: "app-three-bg",
  templateUrl: "./three-bg.component.html",
  styleUrls: ["./three-bg.component.scss"],
})
export class ThreeBgComponent implements AfterViewInit, OnDestroy {
  @ViewChild("canvas", { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animationId!: number;
  private clock = new THREE.Clock();

  private particles!: THREE.Points;
  private floatingNodes: THREE.Mesh[] = [];
  private connectionLines!: THREE.LineSegments;
  private torusKnot!: THREE.Mesh;
  private icosahedron!: THREE.Mesh;
  private mouse = new THREE.Vector2(0, 0);
  private targetMouse = new THREE.Vector2(0, 0);

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initScene();
      this.buildParticleField();
      this.buildFloatingNodes();
      this.buildConnections();
      this.buildIntroGeometry();
      this.animate();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationId);
    this.renderer.dispose();
  }

  @HostListener("window:resize")
  onResize(): void {
    this.ngZone.runOutsideAngular(() => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  @HostListener("document:mousemove", ["$event"])
  onMouseMove(event: MouseEvent): void {
    this.targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  private initScene(): void {
    const canvas = this.canvasRef.nativeElement;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200,
    );
    this.camera.position.set(0, 0, 30);

    const ambient = new THREE.AmbientLight(0x6b8cff, 0.4);
    this.scene.add(ambient);

    const light1 = new THREE.PointLight(0x63b3ed, 3, 80);
    light1.position.set(20, 20, 20);
    this.scene.add(light1);

    const light2 = new THREE.PointLight(0x76e4b0, 2, 60);
    light2.position.set(-20, -10, 10);
    this.scene.add(light2);

    const light3 = new THREE.PointLight(0xb794f4, 1.5, 50);
    light3.position.set(0, -20, 5);
    this.scene.add(light3);
  }

  private buildParticleField(): void {
    const count = 1800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const palette = [
      new THREE.Color(0x63b3ed),
      new THREE.Color(0x76e4b0),
      new THREE.Color(0xb794f4),
      new THREE.Color(0xf6ad55),
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80 - 10;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = Math.random() * 1.5 + 0.3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.18,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
      depthWrite: false,
    });

    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  private buildFloatingNodes(): void {
    const nodeData = [
      { pos: [-14, 8, -5], color: 0x63b3ed, scale: 0.6, speed: 0.8 },
      { pos: [12, 12, -8], color: 0x76e4b0, scale: 0.45, speed: 1.1 },
      { pos: [-18, -6, -3], color: 0xb794f4, scale: 0.5, speed: 0.7 },
      { pos: [16, -10, -6], color: 0xf6ad55, scale: 0.55, speed: 0.9 },
      { pos: [-5, 16, -10], color: 0x63b3ed, scale: 0.35, speed: 1.3 },
      { pos: [20, 2, -12], color: 0x76e4b0, scale: 0.4, speed: 0.6 },
      { pos: [-20, 0, -7], color: 0xb794f4, scale: 0.65, speed: 1.0 },
      { pos: [5, -18, -5], color: 0xf6ad55, scale: 0.3, speed: 1.4 },
    ];

    nodeData.forEach((data) => {
      const geo = new THREE.IcosahedronGeometry(data.scale, 1);
      const mat = new THREE.MeshPhongMaterial({
        color: data.color,
        emissive: data.color,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.7,
        wireframe: Math.random() > 0.5,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(data.pos[0], data.pos[1], data.pos[2]);
      mesh.userData["speed"] = data.speed;
      mesh.userData["originY"] = data.pos[1];
      this.floatingNodes.push(mesh);
      this.scene.add(mesh);
    });
  }

  private buildConnections(): void {
    const linePositions: number[] = [];
    const lineColors: number[] = [];

    const allPositions = this.floatingNodes.map((n) => n.position);
    const palette = [0x63b3ed, 0x76e4b0, 0xb794f4];

    for (let i = 0; i < allPositions.length; i++) {
      for (let j = i + 1; j < allPositions.length; j++) {
        const dist = allPositions[i].distanceTo(allPositions[j]);
        if (dist < 28) {
          linePositions.push(
            allPositions[i].x,
            allPositions[i].y,
            allPositions[i].z,
            allPositions[j].x,
            allPositions[j].y,
            allPositions[j].z,
          );
          const c = new THREE.Color(
            palette[Math.floor(Math.random() * palette.length)],
          );
          lineColors.push(c.r, c.g, c.b, c.r, c.g, c.b);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linePositions, 3),
    );
    geo.setAttribute("color", new THREE.Float32BufferAttribute(lineColors, 3));

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    });

    this.connectionLines = new THREE.LineSegments(geo, mat);
    this.scene.add(this.connectionLines);
  }

  private buildIntroGeometry(): void {
    const torusGeo = new THREE.TorusKnotGeometry(3.5, 0.8, 180, 20, 3, 5);
    const torusMat = new THREE.MeshPhongMaterial({
      color: 0x63b3ed,
      emissive: 0x1a3a5c,
      emissiveIntensity: 0.5,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    this.torusKnot = new THREE.Mesh(torusGeo, torusMat);
    this.torusKnot.position.set(14, 2, -15);
    this.scene.add(this.torusKnot);

    const icoGeo = new THREE.IcosahedronGeometry(2.2, 2);
    const icoMat = new THREE.MeshPhongMaterial({
      color: 0x76e4b0,
      emissive: 0x0a2a1a,
      emissiveIntensity: 0.4,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    this.icosahedron = new THREE.Mesh(icoGeo, icoMat);
    this.icosahedron.position.set(-16, -8, -12);
    this.scene.add(this.icosahedron);

    const octGeo = new THREE.OctahedronGeometry(1.5, 0);
    const octMat = new THREE.MeshPhongMaterial({
      color: 0xb794f4,
      emissive: 0x1a0a2a,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.35,
    });
    const octahedron = new THREE.Mesh(octGeo, octMat);
    octahedron.position.set(0, -14, -8);
    this.scene.add(octahedron);
    this.floatingNodes.push(octahedron);
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());

    const t = this.clock.getElapsedTime();

    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;

    this.camera.position.x +=
      (this.mouse.x * 3 - this.camera.position.x) * 0.02;
    this.camera.position.y +=
      (this.mouse.y * 2 - this.camera.position.y) * 0.02;
    this.camera.lookAt(0, 0, 0);

    this.particles.rotation.y = t * 0.015;
    this.particles.rotation.x = t * 0.008;

    this.floatingNodes.forEach((node, i) => {
      const speed = node.userData["speed"] ?? 1;
      const originY = node.userData["originY"] ?? 0;
      node.position.y = originY + Math.sin(t * speed + i * 1.2) * 0.8;
      node.rotation.x = t * speed * 0.4;
      node.rotation.y = t * speed * 0.3;
    });

    if (this.torusKnot) {
      this.torusKnot.rotation.x = t * 0.12;
      this.torusKnot.rotation.y = t * 0.18;
    }
    if (this.icosahedron) {
      this.icosahedron.rotation.x = -t * 0.15;
      this.icosahedron.rotation.z = t * 0.1;
    }

    if (this.connectionLines && this.floatingNodes.length) {
      const posAttr = this.connectionLines.geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      let idx = 0;
      for (let i = 0; i < this.floatingNodes.length; i++) {
        for (let j = i + 1; j < this.floatingNodes.length; j++) {
          const a = this.floatingNodes[i].position;
          const b = this.floatingNodes[j].position;
          if (a.distanceTo(b) < 28) {
            if (idx + 5 < posAttr.count * 3) {
              posAttr.setXYZ(idx / 3, a.x, a.y, a.z);
              posAttr.setXYZ(idx / 3 + 1, b.x, b.y, b.z);
              idx += 6;
            }
          }
        }
      }
      posAttr.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
