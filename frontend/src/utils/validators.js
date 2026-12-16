const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{10,15}$/;
const PASSWORD_LETTER_REGEX = /[A-Za-z]/;
const PASSWORD_NUMBER_REGEX = /\d/;

export function validateEmail(email) {
  const value = String(email || "").trim();
  if (!value) return "Email address is required.";
  if (!EMAIL_REGEX.test(value)) return "Please enter a valid email address.";
  return "";
}

export function validatePassword(password, { strong = false } = {}) {
  const value = String(password || "");
  if (!value) return "Password is required.";
  if (value.length < 6) return "Password must be at least 6 characters long.";
  if (strong) {
    if (!PASSWORD_LETTER_REGEX.test(value) || !PASSWORD_NUMBER_REGEX.test(value)) {
      return "Password must contain at least one letter and one number.";
    }
  }
  return "";
}

export function validateRegisterForm(values) {
  const errors = {};
  const name = String(values.name || "").trim();

  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length < 2) {
    errors.name = "Full name must be at least 2 characters.";
  } else if (name.length > 80) {
    errors.name = "Full name cannot exceed 80 characters.";
  }

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(values.password, { strong: true });
  if (passwordError) errors.password = passwordError;

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function validateLoginForm(values) {
  const errors = {};

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return errors;
}

export function validateItemForm(values) {
  const errors = {};

  if (!["lost", "found"].includes(String(values.type || "").toLowerCase())) {
    errors.type = "Please choose either Lost or Found.";
  }

  const title = String(values.title || "").trim();
  if (!title) {
    errors.title = "Item title is required.";
  } else if (title.length < 3) {
    errors.title = "Title must be at least 3 characters.";
  } else if (title.length > 100) {
    errors.title = "Title cannot exceed 100 characters.";
  }

  if (!String(values.category || "").trim()) {
    errors.category = "Please select a category.";
  }

  if (!values.date) {
    errors.date = "Date is required.";
  } else {
    const selected = new Date(values.date);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (Number.isNaN(selected.getTime())) {
      errors.date = "Please enter a valid date.";
    } else if (selected > today) {
      errors.date = "Date cannot be in the future.";
    }
  }

  const location = String(values.location || "").trim();
  if (!location) {
    errors.location = "Campus location is required.";
  } else if (location.length < 3) {
    errors.location = "Location must be at least 3 characters.";
  } else if (location.length > 150) {
    errors.location = "Location cannot exceed 150 characters.";
  }

  const description = String(values.description || "").trim();
  if (!description) {
    errors.description = "Description is required.";
  } else if (description.length < 10) {
    errors.description = "Please provide at least 10 characters describing the item.";
  } else if (description.length > 1000) {
    errors.description = "Description cannot exceed 1000 characters.";
  }

  const contact = String(values.contactInfo || "").trim();
  if (!contact) {
    errors.contactInfo = "Contact email or phone number is required.";
  } else if (!EMAIL_REGEX.test(contact) && !PHONE_REGEX.test(contact)) {
    errors.contactInfo = "Enter a valid email address or 10-digit phone number.";
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
