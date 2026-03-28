import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ElementRef,
  ViewChild,
  NgZone,
} from "@angular/core";
import * as THREE from "three";

@Component({
  selector: "app-intro",
  templateUrl: "./intro.component.html",
  styleUrls: ["./intro.component.scss"],
})
export class IntroComponent implements AfterViewInit, OnDestroy {
  @ViewChild("introCanvas", { static: false })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animId!: number;
  private clock = new THREE.Clock();
  private sphere!: THREE.Mesh;
  private ring1!: THREE.Mesh;
  private ring2!: THREE.Mesh;
  private innerDots!: THREE.Points;

  roles = [
    "Full-Stack Engineer",
    "Spring Boot Developer",
    "Angular Architect",
    "AWS Solutions Architect",
  ];
  currentRole = 0;
  displayRole = "";
  private typewriterTimer: any;

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.startTypewriter();
    this.ngZone.runOutsideAngular(() => {
      this.init3D();
      this.animate();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
    if (this.renderer) this.renderer.dispose();
    clearInterval(this.typewriterTimer);
  }

  private startTypewriter(): void {
    let charIdx = 0;
    let deleting = false;
    let pause = 0;

    const tick = () => {
      const full = this.roles[this.currentRole];
      if (!deleting && charIdx <= full.length) {
        this.displayRole = full.slice(0, charIdx++);
        setTimeout(tick, 70);
      } else if (!deleting && charIdx > full.length) {
        pause++;
        if (pause < 30) {
          setTimeout(tick, 60);
          return;
        }
        deleting = true;
        setTimeout(tick, 80);
      } else if (deleting && charIdx > 0) {
        this.displayRole = full.slice(0, --charIdx);
        setTimeout(tick, 40);
      } else {
        deleting = false;
        pause = 0;
        this.currentRole = (this.currentRole + 1) % this.roles.length;
        setTimeout(tick, 300);
      }
    };
    tick();
  }

  private init3D(): void {
    const canvas = this.canvasRef.nativeElement;
    const w = canvas.parentElement?.clientWidth ?? 400;
    const h = canvas.parentElement?.clientHeight ?? 400;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    this.camera.position.set(0, 0, 9);

    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambient);
    const pt1 = new THREE.PointLight(0x63b3ed, 4, 30);
    pt1.position.set(5, 5, 5);
    this.scene.add(pt1);
    const pt2 = new THREE.PointLight(0x76e4b0, 3, 25);
    pt2.position.set(-5, -3, 3);
    this.scene.add(pt2);

    const sphereGeo = new THREE.IcosahedronGeometry(2, 4);
    const sphereMat = new THREE.MeshPhongMaterial({
      color: 0x63b3ed,
      emissive: 0x0a2040,
      emissiveIntensity: 0.6,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    this.sphere = new THREE.Mesh(sphereGeo, sphereMat);
    this.scene.add(this.sphere);

    const coreGeo = new THREE.SphereGeometry(1.2, 32, 32);
    const coreMat = new THREE.MeshPhongMaterial({
      color: 0x0d2040,
      emissive: 0x63b3ed,
      emissiveIntensity: 0.12,
      transparent: true,
      opacity: 0.6,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    this.scene.add(core);

    const ring1Geo = new THREE.TorusGeometry(2.9, 0.018, 8, 120);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x63b3ed,
      transparent: true,
      opacity: 0.4,
    });
    this.ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    this.ring1.rotation.x = Math.PI / 3;
    this.scene.add(this.ring1);

    const ring2Geo = new THREE.TorusGeometry(3.4, 0.012, 8, 120);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x76e4b0,
      transparent: true,
      opacity: 0.25,
    });
    this.ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    this.ring2.rotation.x = -Math.PI / 4;
    this.ring2.rotation.y = Math.PI / 5;
    this.scene.add(this.ring2);

    const dotCount = 60;
    const dotPositions = new Float32Array(dotCount * 3);
    const dotColors = new Float32Array(dotCount * 3);
    const colors = [
      new THREE.Color(0x63b3ed),
      new THREE.Color(0x76e4b0),
      new THREE.Color(0xb794f4),
    ];
    for (let i = 0; i < dotCount; i++) {
      const theta = (i / dotCount) * Math.PI * 2;
      const r = 2.9 + (Math.random() - 0.5) * 1.4;
      dotPositions[i * 3] = r * Math.cos(theta);
      dotPositions[i * 3 + 1] = (Math.random() - 0.5) * 2;
      dotPositions[i * 3 + 2] = r * Math.sin(theta);
      const c = colors[i % colors.length];
      dotColors[i * 3] = c.r;
      dotColors[i * 3 + 1] = c.g;
      dotColors[i * 3 + 2] = c.b;
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.BufferAttribute(dotPositions, 3));
    dotGeo.setAttribute("color", new THREE.BufferAttribute(dotColors, 3));
    this.innerDots = new THREE.Points(
      dotGeo,
      new THREE.PointsMaterial({
        size: 0.09,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
      }),
    );
    this.scene.add(this.innerDots);
  }

  private animate(): void {
    this.animId = requestAnimationFrame(() => this.animate());
    const t = this.clock.getElapsedTime();

    if (this.sphere) {
      this.sphere.rotation.y = t * 0.22;
      this.sphere.rotation.x = t * 0.1;
    }
    if (this.ring1) {
      this.ring1.rotation.z = t * 0.18;
    }
    if (this.ring2) {
      this.ring2.rotation.y = t * 0.14;
      this.ring2.rotation.z = -t * 0.08;
    }
    if (this.innerDots) {
      this.innerDots.rotation.y = -t * 0.12;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
