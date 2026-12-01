// Validators return an error message, or "" when the value is valid.
const required = (v) => (v.trim() ? "" : "This field is required.");
const phone = (v) =>
  /^\+?\d{7,15}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Enter a valid phone number.";
const age = (v) => (+v >= 1 && +v <= 120 ? "" : "Enter an age between 1 and 120.");
const password = (v) => (v.length >= 8 ? "" : "Password must be at least 8 characters.");

const f = {
  name: { name: "name", label: "Name", autoComplete: "name", validate: required },
  phone: { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", validate: phone },
  age: { name: "age", label: "Age", type: "number", inputMode: "numeric", validate: age },
  password: { name: "password", label: "Password", type: "password", autoComplete: "new-password", validate: password },
  address: { name: "address", label: "Address", autoComplete: "street-address", optional: true },
  specialty: { name: "specialty", label: "Specialty", validate: required },
  license: { name: "license", label: "License number", validate: required },
};

export const signInFields = [
  { ...f.phone, label: "Phone Number", required: true },
  { ...f.password, autoComplete: "current-password", validate: required },
];

export const signUpConfig = {
  patient: { subtitle: "Patient account", fields: [f.name, f.phone, f.age, f.password, f.address] },
  doctor: { subtitle: "Doctor account", fields: [f.name, f.phone, f.password, f.specialty, f.license] },
};
