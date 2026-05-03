import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-multi-select',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './multi-select.component.html',
    styleUrl: './multi-select.component.css'
})
export class MultiSelectComponent implements OnInit {
    @Input() label: string = '';
    @Input() options: string[] = [];
    @Input() selected: string[] = [];
    @Input() maxSelect: number = 999; // unlimited by default
    @Output() selectedChange = new EventEmitter<string[]>();

    searchText: string = '';

    get filteredOptions(): string[] {
        if (!this.searchText) return this.options;
        return this.options.filter(o =>
            o.toLowerCase().includes(this.searchText.toLowerCase())
        );
    }

    ngOnInit() {
        if (!this.selected) this.selected = [];
    }

    isChecked(option: string): boolean {
        return this.selected.includes(option);
    }

    toggle(option: string) {
        const idx = this.selected.indexOf(option);
        if (idx > -1) {
            this.selected = this.selected.filter(s => s !== option);
        } else {
            if (this.selected.length >= this.maxSelect) {
                alert(`You can select at most ${this.maxSelect} option(s).`);
                return;
            }
            this.selected = [...this.selected, option];
        }
        this.selectedChange.emit(this.selected);
    }

    clearAll() {
        this.selected = [];
        this.selectedChange.emit(this.selected);
    }
}
