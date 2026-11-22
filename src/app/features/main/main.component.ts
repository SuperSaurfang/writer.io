import { Component, OnInit } from '@angular/core';
import { MatDrawer, MatDrawerContainer, MatDrawerContent } from '@angular/material/sidenav';
import { LeftSideBar } from "@app/features/left-side-bar";
import { MainSection } from "@app/features/main-section";
import { RightSideBar } from "@app/features/right-side-bar";
import { ResizeDirective } from "@app/shared";

@Component({
  selector: 'app-main',
  imports: [
    MatDrawer,
    MatDrawerContainer,
    MatDrawerContent,
    LeftSideBar,
    MainSection,
    RightSideBar,
    ResizeDirective
  ],
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
