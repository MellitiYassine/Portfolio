import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  NgZone,
} from "@angular/core";
import * as THREE from "three";

export interface ContactLink {
  label: string;
  value: string;
  href: string;
  icon: string;
  color: string;
}

@Component({
  selector: "app-contact",
  templateUrl: "./contact.component.html",
  styleUrls: ["./contact.component.scss"],
})
export class ContactComponent implements AfterViewInit, OnDestroy {
  @ViewChild("contactCanvas", { static: false })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animId!: number;
  private clock = new THREE.Clock();
  private msgGeo!: THREE.Group;

  terminalLines = [
    {
      prompt: "$",
      cmd: "whoami",
      output: "Yassine Melliti — Full-Stack Engineer",
    },
    {
      prompt: "$",
      cmd: "cat location.txt",
      output: "Tunisia 🇹🇳  ·  open to freelance",
    },
    {
      prompt: "$",
      cmd: "echo $STACK",
      output: "Spring Boot · Java Desktop · Angular · Kafka · AWS",
    },
    {
      prompt: "$",
      cmd: "echo $STATUS",
      output: "✓  Available for freelance",
      accent: true,
    },
  ];

  contacts: ContactLink[] = [
    {
      label: "Email",
      value: "mellitiyassine11@gmail.com",
      href: "mailto:mellitiyassine11@gmail.com",
      icon: "✉",
      color: "#63b3ed",
    },
    {
      label: "GitHub",
      value: "github.com/MellitiYassine",
      href: "https://github.com/MellitiYassine",
      icon: "⌥",
      color: "#76e4b0",
    },
    {
      label: "LinkedIn",
      value: "yassine-melliti",
      href: "https://linkedin.com/in/yassine-melliti/",
      icon: "⬡",
      color: "#63b3ed",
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

    const pt1 = new THREE.PointLight(0x63b3ed, 4, 20);
    pt1.position.set(4, 4, 4);
    this.scene.add(pt1);
    const pt2 = new THREE.PointLight(0x76e4b0, 3, 15);
    pt2.position.set(-4, -3, 2);
    this.scene.add(pt2);

    this.msgGeo = new THREE.Group();

    // Envelope-like shape: flat box
    const envGeo = new THREE.BoxGeometry(3.5, 2.5, 0.08);
    const envMat = new THREE.MeshPhongMaterial({
      color: 0x111128,
      emissive: 0x63b3ed,
      emissiveIntensity: 0.08,
      transparent: true,
      opacity: 0.9,
    });
    const envelope = new THREE.Mesh(envGeo, envMat);
    this.msgGeo.add(envelope);

    // @ wireframe torus for the @ symbol feel
    const atGeo = new THREE.TorusGeometry(0.6, 0.12, 10, 50);
    const atMat = new THREE.MeshPhongMaterial({
      color: 0x63b3ed,
      emissive: 0x63b3ed,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.85,
    });
    const at = new THREE.Mesh(atGeo, atMat);
    at.position.set(0, 0, 0.2);
    this.msgGeo.add(at);

    // Orbiting signal dots
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const dotGeo = new THREE.SphereGeometry(0.08, 8, 8);
      const dotMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x63b3ed : 0x76e4b0,
        transparent: true,
        opacity: 0.8,
      });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(Math.cos(angle) * 2.2, Math.sin(angle) * 1.5, 0.3);
      dot.userData["angle"] = angle;
      dot.userData["speed"] = 0.5 + i * 0.07;
      this.msgGeo.add(dot);
    }

    this.scene.add(this.msgGeo);
  }

  private animate(): void {
    this.animId = requestAnimationFrame(() => this.animate());
    const t = this.clock.getElapsedTime();

    if (this.msgGeo) {
      this.msgGeo.rotation.y = Math.sin(t * 0.4) * 0.5;
      this.msgGeo.rotation.x = Math.sin(t * 0.3) * 0.2;

      // Animate signal dots
      this.msgGeo.children.forEach((child, i) => {
        if (i > 1 && child.userData["angle"] !== undefined) {
          const angle = child.userData["angle"] + t * child.userData["speed"];
          child.position.x = Math.cos(angle) * 2.2;
          child.position.y = Math.sin(angle) * 1.5;
        }
      });
    }

    this.renderer.render(this.scene, this.camera);
  }
}
