import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-investorlogin',
  templateUrl: './investorlogin.component.html',
  styleUrls: ['./investorlogin.component.scss'],
  imports: [ReactiveFormsModule],
  standalone: true,
})
export class InvestorloginComponent {
  lis = [];
  firstFormGroup = new FormGroup({
    username: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required),
  });
  constructor(private router: Router, private http: HttpClient) {}

  // constructor() { }

  submit() {
    if (this.firstFormGroup.valid) {
      var body: any = new FormData();
      body.append('username', this.firstFormGroup.value.username);
      body.append('password', this.firstFormGroup.value.password);

      console.log(this.firstFormGroup.value.username);
      console.log(this.firstFormGroup.value.password);

      this.http.post<any>(`${environment.API2_URL}/token`, body).subscribe(
        (data) => {
          localStorage.setItem('token', data.access);
          this.router.navigateByUrl('/investorscreen');
        },
        () => {
          Swal.fire('Invalid Credentials', 'Please try again', 'error');
        }
      );
    } else {
      // Swal.fire('Fill all the required details')
      window.alert('Fill all the required details');
    }
  }
}
