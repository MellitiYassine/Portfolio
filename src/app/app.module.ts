import { NgModule } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";

import { AppComponent } from "./app.component";
import { NavComponent } from "./components/nav/nav.component";
import { AboutComponent } from "./components/about/about.component";
import { ExperienceComponent } from "./components/experience/experience.component";
import { SkillsComponent } from "./components/skills/skills.component";
import { EducationComponent } from "./components/education/education.component";
import { CertificationsComponent } from "./components/certifications/certifications.component";
import { ContactComponent } from "./components/contact/contact.component";
import { ThreeBgComponent } from "./components/three-bg/three-bg.component";
import { IntroComponent } from "./components/intro/intro.component";

@NgModule({
  declarations: [
    AppComponent,
    NavComponent,
    IntroComponent,
    AboutComponent,
    ExperienceComponent,
    SkillsComponent,
    EducationComponent,
    CertificationsComponent,
    ContactComponent,
    ThreeBgComponent,
  ],
  imports: [BrowserModule, BrowserAnimationsModule, CommonModule, FormsModule],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
