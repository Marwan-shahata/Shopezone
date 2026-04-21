import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// ─── Why a FormGroup-level validator? ───
// A field-level validator only sees ONE control's value.
// To compare password vs confirmPassword, we need
// access to the ENTIRE form group — so we apply it
// at the group level using a custom ValidatorFn.

export function mustMatch(
  passwordField: string,
  confirmPasswordField: string
): ValidatorFn {

  return (group: AbstractControl): ValidationErrors | null => {

    const password = group.get(passwordField);
    const confirmPassword = group.get(confirmPasswordField);

    // Safety check — both controls must exist
    if (!password || !confirmPassword) return null;

    // If confirmPassword already has other errors, don't override them
    if (
      confirmPassword.errors &&
      !confirmPassword.errors['mustMatch']
    ) {
      return null;
    }

    // ─── Compare the two values ───
    if (password.value !== confirmPassword.value) {
      // Set error on the confirmPassword control directly
      confirmPassword.setErrors({ mustMatch: true });
      return { mustMatch: true };
    } else {
      // Clear the mustMatch error if passwords now match
      confirmPassword.setErrors(null);
      return null;
    }
  };
}
