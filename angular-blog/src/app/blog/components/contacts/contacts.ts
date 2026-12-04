import { Component } from '@angular/core';
import { TemplateForm } from '../template-form/template-form';

@Component({
  selector: 'app-contacts',
  imports: [TemplateForm],
  templateUrl: './contacts.html',
  styleUrl: './contacts.css',
})
export class Contacts {}
