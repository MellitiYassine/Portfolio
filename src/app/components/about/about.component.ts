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
  selector: "app-about",
  templateUrl: "./about.component.html",
  styleUrls: ["./about.component.scss"],
})
export class AboutComponent implements AfterViewInit, OnDestroy {
  @ViewChild("aboutCanvas", { static: false })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animId!: number;
  private clock = new THREE.Clock();
  private dna!: THREE.Group;

  languages = [
    { name: "Arabic", level: "Native", cls: "native", pct: 100 },
    { name: "French", level: "Fluent", cls: "fluent", pct: 90 },
    { name: "English", level: "Advanced", cls: "advanced", pct: 78 },
    { name: "German", level: "Beginner", cls: "beginner", pct: 25 },
  ];

  stats = [
    { value: "3+", label: "Years Experience" },
    { value: "2", label: "AWS Certifications" },
    { value: "3", label: "Major Projects" },
  ];

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initDNA();
      this.animateDNA();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
    if (this.renderer) this.renderer.dispose();
  }

  private initDNA(): void {
    const canvas = this.canvasRef.nativeElement;
    const w = 280;
    const h = 280;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    this.camera.position.set(0, 0, 8);

    const pt1 = new THREE.PointLight(0x63b3ed, 3, 20);
    pt1.position.set(4, 4, 4);
    this.scene.add(pt1);
    const pt2 = new THREE.PointLight(0xb794f4, 2, 15);
    pt2.position.set(-4, -3, 2);
    this.scene.add(pt2);

    this.dna = new THREE.Group();

    const strandCount = 40;
    const height = 5;
    const radius = 1.2;

    for (let i = 0; i < strandCount; i++) {
      const t = i / strandCount;
      const angle = t * Math.PI * 4;
      const y = (t - 0.5) * height;

      const sGeo = new THREE.SphereGeometry(0.08, 8, 8);
      const sMat = new THREE.MeshPhongMaterial({
        color: 0x63b3ed,
        emissive: 0x63b3ed,
        emissiveIntensity: 0.4,
      });
      const sA = new THREE.Mesh(sGeo, sMat);
      sA.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      this.dna.add(sA);

      const sMat2 = new THREE.MeshPhongMaterial({
        color: 0x76e4b0,
        emissive: 0x76e4b0,
        emissiveIntensity: 0.4,
      });
      const sB = new THREE.Mesh(sGeo.clone(), sMat2);
      sB.position.set(
        Math.cos(angle + Math.PI) * radius,
        y,
        Math.sin(angle + Math.PI) * radius,
      );
      this.dna.add(sB);

      if (i % 4 === 0) {
        const rungGeo = new THREE.CylinderGeometry(0.02, 0.02, radius * 2, 6);
        const rungMat = new THREE.MeshBasicMaterial({
          color: 0x334466,
          transparent: true,
          opacity: 0.5,
        });
        const rung = new THREE.Mesh(rungGeo, rungMat);
        rung.position.set(0, y, 0);
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = angle;
        this.dna.add(rung);
      }
    }

    this.scene.add(this.dna);
  }

  private animateDNA(): void {
    this.animId = requestAnimationFrame(() => this.animateDNA());
    const t = this.clock.getElapsedTime();
    if (this.dna) {
      this.dna.rotation.y = t * 0.45;
    }
    this.renderer.render(this.scene, this.camera);
  }
}
