import { bootstrapApplication } from '@angular/platform-browser';
import { Component } from '@angular/core';

@Component({
    selector: 'app-root',
    standalone: true,
    template: `
    <div style="text-align:center">
      <h1>Welcome to {{title}}!</h1>
      <p>Start editing to see some magic happen :)</p>
    </div>
  `,
})
export class App {
    title = 'Angular';
}

bootstrapApplication(App);
