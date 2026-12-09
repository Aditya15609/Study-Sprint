// validation.js - Form validation utilities
export const Validation = {
  required(value) {
    return value !== null && value !== undefined && value.toString().trim() !== '';
  },

  minLength(value, min) {
    return value && value.toString().length >= min;
  },

  maxLength(value, max) {
    return value && value.toString().length <= max;
  },

  isNumber(value) {
    return !isNaN(value) && !isNaN(parseFloat(value));
  },

  isPositiveNumber(value) {
    return this.isNumber(value) && parseFloat(value) > 0;
  },

  isInRange(value, min, max) {
    const num = parseFloat(value);
    return this.isNumber(value) && num >= min && num <= max;
  },

  validateForm(formData, rules) {
    const errors = {};
    for (const [field, fieldRules] of Object.entries(rules)) {
      const value = formData[field];
      for (const rule of fieldRules) {
        if (!rule.validator(value)) {
          errors[field] = rule.message;
          break;
        }
      }
    }
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
};
