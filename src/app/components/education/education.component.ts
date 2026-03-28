import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  NgZone,
} from "@angular/core";
import * as THREE from "three";

export interface Education {
  icon: string;
  degree: string;
  school: string;
  shortName: string;
  period: string;
  description: string;
  color: string;
}

@Component({
  selector: "app-education",
  templateUrl: "./education.component.html",
  styleUrls: ["./education.component.scss"],
})
export class EducationComponent implements AfterViewInit, OnDestroy {
  @ViewChild("eduCanvas", { static: false })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animId!: number;
  private clock = new THREE.Clock();
  private polyGroup!: THREE.Group;

  education: Education[] = [
    {
      icon: "🎓",
      degree: "Engineering Degree in Computer Science",
      school: "Faculty of Sciences of Tunis",
      shortName: "FST",
      period: "2021 – 2023",
      description:
        "Specialized in software engineering, distributed systems, algorithms, data structures, and database management. Graduated with a focus on practical applied engineering.",
      color: "#63b3ed",
    },
    {
      icon: "📐",
      degree: "Engineering Preparatory Classes",
      school: "Preparatory Institute for Engineering Studies in Tunis",
      shortName: "IPEIT",
      period: "2018 – 2020",
      description:
        "Rigorous two-year programme in advanced mathematics, physics, and computer science fundamentals — preparing for competitive engineering entrance exams.",
      color: "#b794f4",
    },
  ];

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initScene();
      this.animate();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
    if (this.renderer) this.renderer.dispose();
  }

  private initScene(): void {
    const canvas = this.canvasRef.nativeElement;
    const w = 300;
    const h = 300;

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
    const pt1 = new THREE.PointLight(0x63b3ed, 4, 20);
    pt1.position.set(4, 4, 4);
    this.scene.add(pt1);
    const pt2 = new THREE.PointLight(0xb794f4, 3, 16);
    pt2.position.set(-4, -3, 2);
    this.scene.add(pt2);

    this.polyGroup = new THREE.Group();

    const dodGeo = new THREE.DodecahedronGeometry(2.8, 0);
    const dodMat = new THREE.MeshPhongMaterial({
      color: 0x63b3ed,
      emissive: 0x0a1a30,
      emissiveIntensity: 0.5,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const dodecahedron = new THREE.Mesh(dodGeo, dodMat);
    this.polyGroup.add(dodecahedron);

    const icoGeo = new THREE.IcosahedronGeometry(1.5, 1);
    const icoMat = new THREE.MeshPhongMaterial({
      color: 0xb794f4,
      emissive: 0x1a0a30,
      emissiveIntensity: 0.4,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    });
    const ico = new THREE.Mesh(icoGeo, icoMat);
    this.polyGroup.add(ico);

    const coreGeo = new THREE.SphereGeometry(0.6, 16, 16);
    const coreMat = new THREE.MeshPhongMaterial({
      color: 0x63b3ed,
      emissive: 0x63b3ed,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.5,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    this.polyGroup.add(core);

    const verts = dodGeo.attributes["position"];
    for (let i = 0; i < verts.count; i += 2) {
      const dotGeo = new THREE.SphereGeometry(0.055, 6, 6);
      const dotMat = new THREE.MeshBasicMaterial({ color: 0x63b3ed });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(verts.getX(i), verts.getY(i), verts.getZ(i));
      this.polyGroup.add(dot);
    }

    this.scene.add(this.polyGroup);
  }

  private animate(): void {
    this.animId = requestAnimationFrame(() => this.animate());
    const t = this.clock.getElapsedTime();

    if (this.polyGroup) {
      this.polyGroup.rotation.y = t * 0.28;
      this.polyGroup.rotation.x = Math.sin(t * 0.15) * 0.3;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
