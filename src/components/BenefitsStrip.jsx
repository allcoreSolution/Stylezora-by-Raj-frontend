import React from 'react';
import { Truck, ShieldCheck, CalendarDays, RotateCcw } from 'lucide-react';

export default function BenefitsStrip() {
  return (
    <div className="benefits wrap">
      <div>
        <Truck />
        <span>
          <b>Doorstep Delivery</b>
          <small>Convenience, delivered</small>
        </span>
      </div>
      <div>
        <ShieldCheck />
        <span>
          <b>Quality Checked</b>
          <small>Fresh &amp; beautifully cared for</small>
        </span>
      </div>
      <div>
        <CalendarDays />
        <span>
          <b>Flexible Rentals</b>
          <small>Choose what suits you</small>
        </span>
      </div>
      <div>
        <RotateCcw />
        <span>
          <b>Easy Returns</b>
          <small>Celebrate, then send back</small>
        </span>
      </div>
    </div>
  );
}
