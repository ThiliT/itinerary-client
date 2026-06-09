import { GUIDE_OPTIONS, VEHICLE_OPTIONS } from './constants';

export function validateItineraryDetails(form) {
  const errors = {};
  const totalPeople = Number(form.adults || 0) + Number(form.children || 0);
  if (!form.customerName?.trim()) errors.customerName = 'Customer name is required';
  if (Number(form.adults) < 1) errors.adults = 'At least one adult is required';
  if (Number(form.children) < 0) errors.children = 'Children cannot be negative';
  if (Number(form.totalDays) < 1) errors.totalDays = 'Days must be at least 1';

  const guide = GUIDE_OPTIONS.find((g) => g.label === form.guideType);
  if (guide && totalPeople > guide.capacity && Number.isFinite(guide.capacity)) {
    errors.guideType = `Max capacity for ${guide.label} is ${guide.capacity}`;
  }

  const vehicle = VEHICLE_OPTIONS.find((v) => v.label === form.vehicleType);
  if (vehicle && totalPeople > vehicle.capacity) {
    errors.vehicleType = `Max capacity for ${vehicle.label} is ${vehicle.capacity}`;
  }
  return errors;
}
