import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { interval, BehaviorSubject, Subject } from 'rxjs';
import { debounceTime, throttleTime, filter } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { HttpHeaders } from '@angular/common/http';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { CommonModule } from '@angular/common';
import { CountUpDirective } from '../../directives/count.directive';

interface InvestorFundingLog {
  startup_name: number;
  investor_name: {
    name: string;
    image: string;
  }; //misnomer
  funding: number;
}

@Component({
  selector: 'app-public-display',
  templateUrl: './public-display.component.html',
  styleUrls: ['./public-display.component.scss'],
  standalone: true,
  imports: [CommonModule, CountUpDirective],
})
export class PublicDisplayComponent implements OnInit {
  constructor(private http: HttpClient, private router: Router) {}
  readonly INVESTOR_MAX_BID = environment.AMOUNT;
  readonly FUNDING_REQUIREMENT = environment.AMOUNT;
  readonly LOW_END = 100;
  // readonly HIGH_END = 312;

  get HIGH_END() {
    if (this.investors?.length) {
      return Math.max(this.investors.length * this.INVESTOR_MAX_BID, 150);
    }
    return 150;
  }

  funded_true = false;
  current_state: string = '1';

  // bidding_status;
  // waiting_show;
  startup_current: any;
  total_bid_amount = 0;

  counter = 0;

  investors: any[] = [];
  joined_investors: any[] = [];
  total_investors: number = 0;

  // Can be varied from 0 to 3 for different progress bars
  LOADING_TYPE = 3;

  private socket$: Subject<any> = new Subject<any>();

  private _amount = new BehaviorSubject<number>(0);
  progress_amount: number = 0;

  // private _present_investors;
  // present_investors;

  private mock_inv_pipe$ = new BehaviorSubject<InvestorFundingLog[]>([]);
  private latest_id = 0;

  ngOnInit(): void {
    this.http
      .get<any>(`${environment.API2_URL}/investor_fetch`)
      .subscribe((data) => {
        this.investors = data;
        this.total_investors = Object.keys(data).length;
        console.log(data);
      });
    this.http
      .get<any>(`${environment.API2_URL}/get_startup_investors`)
      .subscribe((data) => {
        this.joined_investors = data['investors'];
        // var objectLength = Object.keys(data).length;
        // this.total_investors = objectLength;
        console.log(data);
      });
    this.active();
    this.current_startup();

    // this.socket$ = webSocket(`${environment.WS_URL}/public/`);
    const socketFaker = interval(1000);
    socketFaker.subscribe((n) => {
      this.fakeSocket();
    });

    this.socket$.subscribe(
      (data) => {
        if (data['event'] == 'portal_control') {
          this.current_state = data['scene'];
          if (
            this.startup_current.id != data['startup'] &&
            this.startup_current.id !== null
          ) {
            this.current_startup();
          }
          // this.startup_current = data['startup'];
          this._amount.next(data['total_bid'] ?? 0);
        } else if (data['event'] == 'funding') {
          console.log('Funding event:', data);
          this.joined_investors = data['funded_investors'];
          this._amount.next(data['total_bid'] ?? 0);
        } else if (data['event'] == 'reload') {
          window.location.reload();
        } else {
          console.log(data);
        }
        console.log(data['event'], data);
      },
      (err) => {
        console.error('WebSocket error: ', err);
        // window.location.reload();
      },
      () => console.log('WebSocket connection closed')
    );

    const check = interval(1000);
    check.subscribe((n) => {
      console.log(this.joined_investors);
      // this.active();
      // this.current_startup();
      // this.investor_join();
    });

    // const mock = interval(5000);
    // mock.pipe(
    //   filter(() => Math.random() > 0), // 50% chance to let the value through
    // ).subscribe(n => {
    //   const newInvestor = {
    //     startup_name: 1,
    //     investor_name: {
    //       name: `Investor ${this.latest_id}`,
    //       image: 'https://picsum.photos/200/300'
    //     },
    //     funding: Math.floor(Math.random() * (this.loading_type === 3 ? 20 : 10)) + 1
    //   };
    //   this.latest_id++;
    //   this.mock_inv_pipe$.next([...this.mock_inv_pipe$.getValue(), newInvestor]);
    // })

    // const showAllLoadingTypes = interval(23000);
    // showAllLoadingTypes.subscribe(n => {
    //   this.mock_inv_pipe$.next([]);
    //   if (this.loading_type === 3) { this.loading_type = 0; } else { this.loading_type++; }
    // })

    // check.pipe(
    //   filter(() => Math.random() > 0.5), // 50% chance to let the value through
    // ).subscribe(n => { this.changeval() })

    //In anticipation for possible delay/debounce/throttle
    this._amount.subscribe((newAmount) => {
      this.progress_amount = newAmount; // Apply the update
    });
  }

  get amount() {
    return this._amount.getValue();
  }

  get is_funded() {
    return this.amount >= this.FUNDING_REQUIREMENT;
  }

  fakeSocket() {
    this.http
      .get<any>(`${environment.API2_URL}/get_startup_investors`)
      .subscribe((data) => {
        console.log(data);
        const fakeData = {
          funded_investors: data['investors'],
          total_bid: data['total_bid'] ?? undefined,
          event: 'funding',
        };
        this.socket$.next(fakeData);
      });

    this.http
      .get<any>(`${environment.API2_URL}/portal_control`)
      .subscribe((data) => {
        console.log(data);
        const fakeData = {
          scene: data['current_scene'],
          startup: data['current_startup'] ?? undefined,
          total_bid: data['total_bid'] ?? undefined,
          event: 'portal_control',
        };
        this.socket$.next(fakeData);
      });
  }

  active() {
    this.http
      .get<any>(`${environment.API2_URL}/portal_control`)
      .subscribe((data) => {
        this.current_state = data['current_scene'];
        // this.bidding_status = data['bidding_start'];
        // console.log('State', this.current_state, data);
      });
  }

  current_startup() {
    this.http
      .get<any>(`${environment.API2_URL}/funding_fetch`)
      .subscribe((data) => {
        console.log(data);
        this.startup_current = data[0];
        this._amount.next(data[0]['total_bid']);
        console.log(this.startup_current);
      });
  }

  progressWidth() {
    if (this.progress_amount <= this.FUNDING_REQUIREMENT) {
      return (this.progress_amount / this.FUNDING_REQUIREMENT) * 80;
    }
    if (this.progress_amount <= this.LOW_END) {
      return (
        80 +
        ((this.progress_amount - this.FUNDING_REQUIREMENT) /
          (this.LOW_END - this.FUNDING_REQUIREMENT)) *
          10
      );
    }
    if (this.progress_amount < this.HIGH_END) {
      return (
        90 +
        ((this.progress_amount - this.LOW_END) /
          (this.HIGH_END - this.LOW_END)) *
          10
      );
    }
    return 100;
  }

  getImage(path: any) {
    if (path) {
      return `${path}`;
    }
    return 'investor_fallback.png';
  }

  investor_join() {
    //this.http.get<InvestorFundingLog[]>(`${environment.API2_URL}/startup_funding`)
    //   this.mock_inv_pipe$.subscribe((data) => {
    //     this._present_investors = data;
    //     console.log(this._present_investors);
    //     console.log(this.startup_current['name']);
    //     console.log(this.startup_current);
    //     console.log('here it is printed');
    //     const numInvestors = Object.keys(data).length;
    //     if (numInvestors > 0) {
    //       this.investors_joined = true;
    //       console.log(this.investors_joined);
    //     }
    //     let funding = 0;
    //     for (const investor of Object.values(this._present_investors)) {
    //       funding += Number((investor as any)['funding']);
    //     }
    //     this._amount.next(funding);
    //     if (this.amount >= this.FUNDING_REQUIREMENT) {
    //       this.funded_true = true;
    //     }
    //     this.present_investors = this._present_investors;
    //     // CHECK: required?
    //     // if (numInvestors == this.total_investors) {
    //     //   this.router.navigateByUrl('/');
    //     //   console.log("Bidding complete");
    //     // }
    //     //     this.objectLength = Object.keys(data).length
    //     //     if (this.objectLength > 0) {
    //     //       this.investors_joined = true
    //     //       console.log(this.investors_joined)
    //     //     }
    //     //     if (this.counter == 0) {
    //     //       this.present_investors2 = this.present_investors
    //     //     }
    //     //     var len2 = Object.keys(this.present_investors).length
    //     //     var len1 = Object.keys(this.present_investors2).length
    //     //     console.log(len1)
    //     //     console.log(len2)
    //     //     var funding = 0;
    //     //     for (let i = 0; i < len2; i++) {
    //     //       var a = Number(this.present_investors[i]['funding'])
    //     //       funding += a
    //     //     }
    //     //     if (this.counter == 0) {
    //     //       this.amount = funding
    //     //     }
    //     //     console.log(funding)
    //     //     if (len1 < len2) {
    //     //       this.present_investors2 = this.present_investors
    //     //     }
    //     //     console.log(this.amount)
    //     //     if (this.amount != funding) {
    //     //       this.amount = funding
    //     //     }
    //     //     this.counter += 1
    //     //     console.log(this.present_investors2)
    //     //     if (this.amount >= this.FUNDING_REQUIREMENT) {
    //     //       this.funded_true = true;
    //     //     }
    //     //     if (len2 == this.total_investors) {
    //     //       // this.router.navigateByUrl('/')
    //     //       console.log("Bidding complete")
    //     //     }
    //     //     this.changeval();
    //   });
  }
}
