import { ORDER_STATUSES, CANCELLED, CANCEL_CUTOFF_STATUS } from '../config/orderStatus.js';
import { ApiError } from '../utils/ApiError.js';

export function canCancel(currentStatus) {
  const idx = ORDER_STATUSES.indexOf(currentStatus);
  const cutoffIdx = ORDER_STATUSES.indexOf(CANCEL_CUTOFF_STATUS);
  return idx > -1 && idx < cutoffIdx;
}

export function nextStatus(currentStatus) {
  const idx = ORDER_STATUSES.indexOf(currentStatus);
  return idx > -1 && idx < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[idx + 1] : null;
}

// Throws ApiError if `currentStatus -> targetStatus` is not a legal move: forward
// one step at a time, or a cancellation before printing starts. No skipping, no going back.
export function assertValidTransition(currentStatus, targetStatus) {
  if (currentStatus === CANCELLED || currentStatus === 'Delivered') {
    throw ApiError.badRequest(`Order is already "${currentStatus}" and cannot be updated further`);
  }

  if (targetStatus === CANCELLED) {
    if (!canCancel(currentStatus)) {
      throw ApiError.badRequest(
        `Order can only be cancelled before "${CANCEL_CUTOFF_STATUS}" begins`
      );
    }
    return;
  }

  const expected = nextStatus(currentStatus);
  if (targetStatus !== expected) {
    throw ApiError.badRequest(
      `Invalid transition from "${currentStatus}" to "${targetStatus}". Next allowed status is "${
        expected ?? 'none — order is already complete'
      }".`
    );
  }
}
