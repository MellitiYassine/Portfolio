import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  NgZone,
} from "@angular/core";
import * as THREE from "three";

export interface Certification {
  name: string;
  shortName: string;
  period: string;
  validationId: string;
  color: string;
  icon: string;
}

export interface Extra {
  role: string;
  org: string;
  period: string;
  icon: string;
}

@Component({
  selector: "app-certifications",
  templateUrl: "./certifications.component.html",
  styleUrls: ["./certifications.component.scss"],
})
export class CertificationsComponent implements AfterViewInit, OnDestroy {
  @ViewChild("certCanvas", { static: false })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animId!: number;
  private clock = new THREE.Clock();
  private cloudGroup!: THREE.Group;

  certifications: Certification[] = [
    {
      name: "AWS Certified Solutions Architect – Associate",
      shortName: "SAA-C03",
      period: "May 2023 – May 2026",
      validationId: "30247HD27E41Q0GG",
      color: "#f6ad55",
      icon: "☁",
    },
    {
      name: "AWS Certified Cloud Practitioner",
      shortName: "CLF-C02",
      period: "Dec 2022 – May 2026",
      validationId: "SY15VZJK5BV1QF5Q",
      color: "#63b3ed",
      icon: "☁",
    },
  ];

  extras: Extra[] = [
    {
      role: "Equipment Manager",
      org: "CLLFST — Free Software Club, Faculty of Sciences of Tunis",
      period: "2021 – 2022",
      icon: "🤝",
    },
  ];

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initCloud();
      this.animateCloud();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
    if (this.renderer) this.renderer.dispose();
  }

  private initCloud(): void {
    const canvas = this.canvasRef.nativeElement;
    const w = 320;
    const h = 200;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    this.camera.position.set(0, 0, 10);

    const pt1 = new THREE.PointLight(0xf6ad55, 4, 20);
    pt1.position.set(3, 3, 5);
    this.scene.add(pt1);
    const pt2 = new THREE.PointLight(0x63b3ed, 3, 15);
    pt2.position.set(-3, -2, 3);
    this.scene.add(pt2);

    this.cloudGroup = new THREE.Group();

    const torusGeo = new THREE.TorusGeometry(1.8, 0.22, 16, 80);
    const torusMat = new THREE.MeshPhongMaterial({
      color: 0xf6ad55,
      emissive: 0x3a2000,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.75,
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    this.cloudGroup.add(torus);

    const ring2Geo = new THREE.TorusGeometry(1.1, 0.1, 10, 60);
    const ring2Mat = new THREE.MeshPhongMaterial({
      color: 0x63b3ed,
      emissive: 0x001530,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.6,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 2;
    this.cloudGroup.add(ring2);

    const positions = [
      [2.8, 0.5, 0],
      [-2.8, -0.5, 0],
      [0, 2.5, 0.5],
      [0, -2.5, -0.5],
    ];
    positions.forEach((p, i) => {
      const cubeGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);
      const cubeMat = new THREE.MeshPhongMaterial({
        color: i % 2 === 0 ? 0xf6ad55 : 0x63b3ed,
        emissive: i % 2 === 0 ? 0xf6ad55 : 0x63b3ed,
        emissiveIntensity: 0.4,
      });
      const cube = new THREE.Mesh(cubeGeo, cubeMat);
      cube.position.set(p[0], p[1], p[2]);
      cube.userData["orbitRadius"] = Math.sqrt(p[0] ** 2 + p[1] ** 2);
      cube.userData["orbitAngle"] = Math.atan2(p[1], p[0]);
      cube.userData["orbitSpeed"] = 0.4 + i * 0.1;
      this.cloudGroup.add(cube);
    });

    this.scene.add(this.cloudGroup);
  }

  private animateCloud(): void {
    this.animId = requestAnimationFrame(() => this.animateCloud());
    const t = this.clock.getElapsedTime();

    if (this.cloudGroup) {
      this.cloudGroup.rotation.y = t * 0.35;
      this.cloudGroup.rotation.x = Math.sin(t * 0.2) * 0.2;

      this.cloudGroup.children.forEach((child, i) => {
        if (i > 1 && child.userData["orbitRadius"]) {
          const angle =
            child.userData["orbitAngle"] + t * child.userData["orbitSpeed"];
          const r = child.userData["orbitRadius"];
          child.position.x = Math.cos(angle) * r;
          child.position.y = Math.sin(angle) * r;
          child.rotation.x = t * 1.2;
          child.rotation.y = t * 0.8;
        }
      });
    }

    this.renderer.render(this.scene, this.camera);
  }
}
