/**
 * Haptic Feedback Utility
 * Provides vibration feedback for mobile devices
 */

/**
 * Trigger haptic feedback
 * @param {number} intensity - Base intensity (duration multiplier)
 * @param {number} hapticMultiplier - User preference multiplier (0-100+)
 */
export function triggerHaptic(intensity, hapticMultiplier) {
  // Multiplier of 0 means disabled
  if (hapticMultiplier === 0) return;

  // Calculate duration
  const duration = Math.round(intensity * hapticMultiplier);

  // Only vibrate if duration is positive and API is available
  if (duration > 0 && navigator.vibrate) {
    try {
      navigator.vibrate(duration);
    } catch (e) {
      // Silently fail if vibration not supported
      console.warn('Haptic feedback not supported:', e);
    }
  }
}

/**
 * Trigger a light haptic feedback (10ms base)
 * @param {number} multiplier - User preference multiplier
 */
export function hapticLight(multiplier) {
  triggerHaptic(10, multiplier);
}

/**
 * Trigger a medium haptic feedback (15ms base)
 * @param {number} multiplier - User preference multiplier
 */
export function hapticMedium(multiplier) {
  triggerHaptic(15, multiplier);
}

/**
 * Trigger a strong haptic feedback (20ms base)
 * @param {number} multiplier - User preference multiplier
 */
export function hapticStrong(multiplier) {
  triggerHaptic(20, multiplier);
}
