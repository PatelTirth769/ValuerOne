import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-join-success',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './join-success.component.html',
    styleUrls: ['./join-success.component.css']
})
export class JoinSuccessComponent implements OnInit {
    referenceNumber = '';
    valuerName = '';
    email = '';

    constructor(private router: Router) {}

    ngOnInit() {
        const state = this.router.getCurrentNavigation()?.extras?.state ||
                      history.state;

        if (state && state['referenceNumber']) {
            this.referenceNumber = state['referenceNumber'];
            this.valuerName      = state['valuerName'] || '';
            this.email           = state['email'] || '';
        } else {
            // If someone lands here directly without state, redirect home
            this.router.navigate(['/']);
        }
    }
}
