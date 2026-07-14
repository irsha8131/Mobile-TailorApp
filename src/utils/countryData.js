// Extend this list as needed — id must match your backend's country_id values.
export const COUNTRIES = [
    { id: 94, code: "KW", name: "Kuwait" },
    { id: 145, code: "SA", name: "Saudi Arabia" },
    { id: 164, code: "AE", name: "United Arab Emirates" },
    { id: 15, code: "BH", name: "Bahrain" },
    { id: 139, code: "QA", name: "Qatar" },
    { id: 130, code: "OM", name: "Oman" },
    { id: 81, code: "IN", name: "India" },
    { id: 84, code: "IQ", name: "Iraq" },
    { id: 90, code: "JO", name: "Jordan" },
    { id: 98, code: "LB", name: "Lebanon" },
    { id: 56, code: "EG", name: "Egypt" },
    { id: 165, code: "GB", name: "United Kingdom" },
    { id: 166, code: "US", name: "United States" },
];

export const getCountryById = (id) => COUNTRIES.find((c) => c.id === id);