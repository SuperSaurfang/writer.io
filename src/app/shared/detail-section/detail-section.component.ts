import { Component, input} from '@angular/core';

@Component({
  selector: 'app-detail-section',
  templateUrl: './detail-section.component.html',
  styleUrls: ['./detail-section.component.scss']
})
export class DetailSectionComponent {
  public title = input('');
  public subtitle = input('');
}
