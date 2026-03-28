import { Component } from "@angular/core";

export interface Job {
  role: string;
  company: string;
  project: string;
  context?: string;
  period: string;
  current: boolean;
  bullets: string[];
  tags: string[];
  color: string;
}

@Component({
  selector: "app-experience",
  templateUrl: "./experience.component.html",
  styleUrls: ["./experience.component.scss"],
})
export class ExperienceComponent {
  activeJob = 0;

  jobs: Job[] = [
    {
      role: "Full-Stack Engineer (External Consultant)",
      company: "Advanced Derivative Solutions",
      project: "BNP Paribas – Finance Desktop Application",
      context: "Mission client (BNP Paribas)",
      period: "Jan 2026 – Present",
      current: true,
      color: "#76e4b0",
      bullets: [
        "Contributed to a Java-based financial desktop application used for trading and risk management workflows.",
        "Implemented and maintained core business features aligned with financial domain constraints and performance requirements.",
        "Worked on complex data processing and domain-specific logic related to financial instruments.",
      ],
      tags: ["Java", "Swing/JavaFX", "Finance"],
    },

    {
      role: "Full-Stack Engineer",
      company: "Advanced Derivative Solutions",
      project: "Quantara",
      period: "Mars 2025 – Dec 2025",
      current: false,
      color: "#63b3ed",
      bullets: [
        "Migrated a legacy monolithic application by upgrading Spring Boot and Angular.",
        "Refactored architecture into Backoffice and Frontoffice apps with Kafka-based async communication.",
        "Improved stability by fixing legacy issues and delivering new features.",
        "Built an external tool for managing feature labelling and visibility.",
      ],
      tags: [
        "Java",
        "Spring Boot",
        "Angular",
        "TypeScript",
        "Apache Kafka",
        "MySQL",
        "PostgreSQL",
        "SQLServer",
      ],
    },
    {
      role: "Full-Stack Engineer",
      company: "Advanced Derivative Solutions",
      project: "QUEST",
      context: "Internal platform / access control system",
      period: "Jul 2023 – Feb 2025",
      current: false,
      color: "#2e0252",
      bullets: [
        "Designed and implemented a comprehensive attribute-based access control (ABAC) system.",
        "Defined fine-grained authorization rules across multiple modules and entities.",
        "Ensured secure and scalable permission handling aligned with business requirements.",
        "Integrated access control logic into existing applications with minimal regression impact.",
      ],
      tags: ["Java", "Spring Boot", "MySQL", "ABAC"],
    },
    {
      role: "End-of-Studies Intern",
      company: "Talan Tunisia",
      project: "Innovation Factory",
      period: "Feb 2023 – May 2023",
      current: false,
      color: "#9f7aea",
      bullets: [
        "Developed a web application for managing restaurant orders.",
        "Built a 3D metaverse experience for interactive ordering.",
      ],
      tags: ["Node.js", "React", "MongoDB"],
    },
  ];

  select(idx: number): void {
    this.activeJob = idx;
  }
}
