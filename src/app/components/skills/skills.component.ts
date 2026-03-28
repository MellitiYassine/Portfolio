import {
  Component,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  NgZone,
} from "@angular/core";
import * as THREE from "three";

export interface SkillGroup {
  icon: string;
  name: string;
  color: string;
  skills: string[];
}

@Component({
  selector: "app-skills",
  templateUrl: "./skills.component.html",
  styleUrls: ["./skills.component.scss"],
})
export class SkillsComponent implements AfterViewInit, OnDestroy {
  @ViewChild("skillsCanvas", { static: false })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animId!: number;
  private clock = new THREE.Clock();
  private orbs: THREE.Mesh[] = [];

  skillGroups: SkillGroup[] = [
    {
      icon: "⌨",
      name: "Languages",
      color: "#63b3ed",
      skills: [
        "Java",
        "Python",
        "C#",
        "C/C++",
        "SQL",
        "TypeScript",
        "JavaScript",
      ],
    },
    {
      icon: "🏗",
      name: "Frameworks",
      color: "#76e4b0",
      skills: ["Spring Boot", "Java Desktopn", "Angular", "Node.js", "React"],
    },
    {
      icon: "🗄",
      name: "Databases",
      color: "#f6ad55",
      skills: ["MySQL", "PostgreSQL", "SQLServer", "MongoDB", "CouchDB"],
    },
    {
      icon: "🖥",
      name: "OS",
      color: "#b794f4",
      skills: ["Linux (Ubuntu)", "Linux (Mint)", "Windows"],
    },
    {
      icon: "🔧",
      name: "Tools",
      color: "#63b3ed",
      skills: ["GitLab", "Apache Kafka", "Git", "Docker", "Jira", ""],
    },
    {
      icon: "☁",
      name: "Cloud / AWS",
      color: "#f6ad55",
      skills: ["EC2", "S3", "Lambda"],
    },
  ];

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initOrbs();
      this.animateOrbs();
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
    if (this.renderer) this.renderer.dispose();
  }

  private initOrbs(): void {
    const canvas = this.canvasRef.nativeElement;
    const w = canvas.parentElement?.clientWidth ?? 500;
    const h = 180;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    this.camera.position.set(0, 0, 14);

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambient);

    const colors = [0x63b3ed, 0x76e4b0, 0xb794f4, 0xf6ad55];

    for (let i = 0; i < 12; i++) {
      const col = colors[i % colors.length];
      const pt = new THREE.PointLight(col, 1.5, 8);

      let geo: THREE.BufferGeometry;
      const r = Math.random() * 0.18 + 0.12;
      if (i % 3 === 0) geo = new THREE.OctahedronGeometry(r, 0);
      else if (i % 3 === 1) geo = new THREE.TetrahedronGeometry(r, 0);
      else geo = new THREE.SphereGeometry(r, 8, 8);

      const mat = new THREE.MeshPhongMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.6,
        transparent: true,
        opacity: 0.85,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 4,
      );
      mesh.userData["originX"] = mesh.position.x;
      mesh.userData["originY"] = mesh.position.y;
      mesh.userData["speed"] = Math.random() * 0.8 + 0.4;
      mesh.userData["phase"] = Math.random() * Math.PI * 2;

      pt.position.copy(mesh.position);
      this.scene.add(pt);
      this.scene.add(mesh);
      this.orbs.push(mesh);
    }
  }

  private animateOrbs(): void {
    this.animId = requestAnimationFrame(() => this.animateOrbs());
    const t = this.clock.getElapsedTime();

    this.orbs.forEach((orb) => {
      const sp = orb.userData["speed"];
      const ph = orb.userData["phase"];
      const oy = orb.userData["originY"];
      orb.position.y = oy + Math.sin(t * sp + ph) * 0.4;
      orb.rotation.x = t * sp * 0.5;
      orb.rotation.y = t * sp * 0.3;
    });

    this.renderer.render(this.scene, this.camera);
  }
}
