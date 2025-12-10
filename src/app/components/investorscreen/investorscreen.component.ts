import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import {
  trigger,
  state,
  style,
  animate,
  transition,
} from '@angular/animations';
import { CommonModule } from '@angular/common';

import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment';
import { HttpHeaders } from '@angular/common/http';
import { Subject, interval } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';

@Component({
  selector: 'app-investorscreen',
  templateUrl: './investorscreen.component.html',
  styleUrls: ['./investorscreen.component.scss'],
  animations: [
    trigger('slideInOut', [
      state('in', style({ transform: 'translateY(0)' })),
      transition('void => *', [
        style({ transform: 'translateY(100%)' }),
        animate('800ms ease-out'),
      ]),
      transition('* => void', [
        animate('800ms ease-in', style({ transform: 'translateY(100%)' })),
      ]),
    ]),
  ],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
})
export class InvestorscreenComponent implements OnInit, OnDestroy {
  readonly INVESTOR_MAX_BID = environment.AMOUNT;
  readonly TTMM_REQUIRED_AMOUNT = environment.AMOUNT;
  investor_profile: any;
  token!: string | null;

  startups: any[] = [];
  fundings: any[] = [];

  current_day!: number; //TODO: CHECK
  current_state!: number; //TODO: CHECK

  current_startup_id!: number; //TODO: CHECK
  current_bid: number = 0;
  has_bid: boolean = false;

  firstFormGroup = new FormGroup({
    amount: new FormControl(0, [Validators.required]),
    slider_input: new FormControl('', [Validators.required]),
  });

  private socket$: Subject<any> = new Subject<any>();

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.token = localStorage.getItem('token');
    if (!this.token) {
      this.router.navigateByUrl('/login');
    }

    this.http
      .get<any>(`${environment.API2_URL}/get_investor_profile`, {
        headers: this.auth_headers,
      })
      .subscribe(
        (data) => {
          this.investor_profile = data;
          //For test with fallback image
          // this.investor_profile = {
          //   ...this.investor_profile,
          //   image: undefined,
          // };
        },
        (error) => {
          if (error.status === 401) {
            Swal.fire('Login', 'Please log-in to bid.', 'info');
            this.router.navigateByUrl('/login');
          } else {
            console.log(error);
          }
        }
      );

    this.http
      .get<any>(`${environment.API2_URL}/startup_fetch`)
      .subscribe((data) => {
        this.startups = data;
        console.log('Startups', data);
      });

    this.http
      .get<any>(`${environment.API2_URL}/portal_control`)
      .subscribe((data) => {
        this.current_state = data['current_scene'];
        this.current_startup_id = data['current_startup'] ?? undefined;
        this.current_day = data['day'];

        console.log(data);
      });

    this.http
      .get<any>(`${environment.API2_URL}/get_own_funding`, {
        headers: this.auth_headers,
      })
      .subscribe(
        (data) => {
          this.has_bid = data['has_bid'];
          if (this.has_bid) this.current_bid = data['bid'];
          this.firstFormGroup.get('amount')?.setValue(this.current_bid);
        },
        (error) => {
          if (error.status === 401) {
            Swal.fire('Login', 'Please log-in to bid.', 'info');
            this.router.navigateByUrl('/login');
          } else {
            console.log(error);
          }
        }
      );
    this.http
      .get<any>(`${environment.API2_URL}/get_investor_funded_startups`, {
        headers: this.auth_headers,
      })
      .subscribe(
        (data) => {
          console.log(data);
          this.fundings = data.map((d: any) => {
            return {
              ...d.startup,
              bid: d.funding,
            };
          });
          console.log(this.fundings);
        },
        (error) => {
          if (error.status === 401) {
            Swal.fire('Login', 'Please log-in to bid.', 'info');
            this.router.navigateByUrl('/login');
          } else {
            console.log(error);
          }
        }
      );

    // this.socket$ = webSocket(
    //   `${environment.WS_URL}/investor/?token=${this.token}`
    // );

    const socketFaker = interval(1000);
    socketFaker.subscribe((n) => {
      this.fakeSocket();
    });

    this.socket$.subscribe(
      (data) => {
        if (data['event'] == 'portal_control') {
          this.current_state = data['scene'];

          //If a new startup is selected
          if (
            this.current_startup_id != data['startup'] &&
            this.current_startup_id !== null
          ) {
            const funding = this.fundings.find(
              ({ id }) => id === this.current_startup_id
            );
            this.has_bid = funding ? true : false;
            this.current_bid = funding?.bid ?? 0;
          }
          this.current_startup_id = data['startup'];

          if (this.current_startup_id != null) {
            console.log('Gonna say this was', data['total_bid']);
            this.updateFundings(data['total_bid']);
            console.log(this.fundings);
          }
        } else {
          console.log(data);
        }
      },
      (err) => {
        console.error('WebSocket error: ', err);
        window.location.reload();
      },
      () => console.log('WebSocket connection closed')
    );
  }

  ngOnDestroy(): void {
    this.socket$.complete();
  }

  get current_startup() {
    return this.startups.find((s) => s.id === this.current_startup_id);
  }

  get auth_headers() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });
  }

  fakeSocket() {
    this.http
      .get<any>(`${environment.API2_URL}/portal_control`)
      .subscribe((data) => {
        const fakeData = {
          scene: data['current_scene'],
          startup: data['current_startup'] ?? undefined,
          total_bid: data['total_bid'] ?? undefined,
          event: 'portal_control',
        };
        this.socket$.next(fakeData);
      });
  }

  startups_on_day(day?: number): any[] {
    if (day) {
      return this.fundings.filter((s) => s.day === day);
    }
    return this.fundings;
  }

  total_bid_on(day?: number): number {
    return this.startups_on_day(day).reduce(
      (acc, s) =>
        acc +
        (s.total_bid >= this.TTMM_REQUIRED_AMOUNT &&
        s.id !== this.current_startup_id
          ? s.bid
          : 0),
      0
    );
  }

  onSliderChange(event: any) {
    let selectedValue = event.target.value;
    console.log(selectedValue);
    if (Number.isNaN(selectedValue)) {
      selectedValue = 0;
    } else if (selectedValue < 0) {
      selectedValue = 0;
    } else if (selectedValue > this.TTMM_REQUIRED_AMOUNT) {
      selectedValue = this.TTMM_REQUIRED_AMOUNT;
    } else if (!Number.isInteger(selectedValue)) {
      selectedValue = Math.round(selectedValue);
    }

    this.firstFormGroup.get('amount')?.setValue(selectedValue);
  }

  getImage(path: any) {
    if (path) {
      return `${path}`;
    }
    return 'investor_fallback.png';
  }

  submit() {
    var body: any = new FormData();

    const bid = this.firstFormGroup.value.amount || 0;
    body.append('startup', this.current_startup_id);
    body.append('bid', bid);

    this.http
      .post<any>(`${environment.API2_URL}/bidding`, body, {
        headers: this.auth_headers,
      })
      .subscribe({
        next: (data) => {
          this.current_bid = bid;
          this.has_bid = true;
          this.updateFundings(data['total_bid'], bid);
          Swal.fire(
            'Bid Successful!',
            'You have successfully placed the bid.',
            'success'
          );
          console.log(data);
        },
        error: (error) => {
          if (error.status === 401) {
            Swal.fire('Login', 'Please log-in to bid.', 'info');
            this.router.navigateByUrl('/login');
          } else if (error.message === 'Bid denied') {
            Swal.fire(
              'Bid Denied!',
              'Your bid was not made, possible due to bidding being closed.',
              'error'
            );
          } else {
            console.log(error);
            Swal.fire(
              'Bid Unsuccessful!',
              'An error occured while trying to place the bid.',
              'error'
            );
          }
        },
      });
  }

  updateFundings(total_bid: number, bid?: number) {
    const funding = this.fundings.find(
      ({ id }) => id === this.current_startup_id
    );

    if (funding) {
      //Update old
      if (bid) funding.bid = bid;
      funding.total_bid = total_bid;
    } else if (bid) {
      //Create new
      this.fundings.push({
        id: this.current_startup_id,
        name: this.startups.find(({ id }) => id === this.current_startup_id)
          .name,
        total_bid,
        bid,
      });
    }
  }
}
