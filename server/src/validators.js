export const CATEGORIES = [
  "Cooked Meals",
  "Bakery",
  "Fresh Produce",
  "Packaged Food",
  "Dairy & Beverages",
  "Other",
];

export const STATUSES = ["pending", "in_progress", "resolved"];

// Allowed lifecycle moves. A listing can be reopened, but a resolved one
// cannot jump straight back to in_progress.
const TRANSITIONS = {
  pending: ["in_progress", "resolved"],
  in_progress: ["pending", "resolved"],
  resolved: ["pending"],
};

export function canTransition(from, to) {
  return from === to || (TRANSITIONS[from] || []).includes(to);
}

const str = (v) => (typeof v === "string" ? v.trim() : "");

/** Validates the body of POST /api/records. Returns { errors, value }. */
export function validateNewRecord(body = {}) {
  const errors = {};
  const value = {
    title: str(body.title),
    category: str(body.category),
    location: str(body.location),
    description: str(body.description),
    citizenName: str(body.citizenName),
  };

  if (!value.title) errors.title = "Title is required.";
  else if (value.title.length < 5) errors.title = "Title must be at least 5 characters.";
  else if (value.title.length > 120) errors.title = "Title must be 120 characters or fewer.";

  if (!value.category) errors.category = "Category is required.";
  else if (!CATEGORIES.includes(value.category))
    errors.category = `Category must be one of: ${CATEGORIES.join(", ")}.`;

  if (!value.location) errors.location = "Pickup location is required.";
  else if (value.location.length > 160) errors.location = "Location must be 160 characters or fewer.";

  if (!value.description) errors.description = "Description is required.";
  else if (value.description.length < 10)
    errors.description = "Description must be at least 10 characters.";
  else if (value.description.length > 1000)
    errors.description = "Description must be 1000 characters or fewer.";

  if (!value.citizenName) errors.citizenName = "Your name is required.";
  else if (value.citizenName.length > 80) errors.citizenName = "Name must be 80 characters or fewer.";

  // Optional: approximate number of meals / servings. Powers the beneficiaries stat.
  if (body.servings !== undefined && body.servings !== null && body.servings !== "") {
    const n = Number(body.servings);
    if (!Number.isInteger(n) || n < 1 || n > 10000) {
      errors.servings = "Servings must be a whole number between 1 and 10000.";
    } else {
      value.servings = n;
    }
  }
  if (value.servings === undefined) value.servings = 1;

  // Optional coordinates for the map
  if (body.lat !== undefined && body.lat !== null && body.lat !== "") {
    const lat = Number(body.lat);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      errors.lat = "Latitude must be between -90 and 90.";
    } else {
      value.lat = Number(lat.toFixed(6));
    }
  }
  if (body.lng !== undefined && body.lng !== null && body.lng !== "") {
    const lng = Number(body.lng);
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      errors.lng = "Longitude must be between -180 and 180.";
    } else {
      value.lng = Number(lng.toFixed(6));
    }
  }
  if (
    body.destinationPlaceId !== undefined &&
    body.destinationPlaceId !== null &&
    body.destinationPlaceId !== ""
  ) {
    const pid = Number(body.destinationPlaceId);
    if (!Number.isInteger(pid) || pid < 1) {
      errors.destinationPlaceId = "Invalid eating place selected.";
    } else {
      value.destinationPlaceId = pid;
    }
  }

  // Food readiness & expiry timings
  const nowMs = Date.now();
  const preparedMs = body.preparedAt ? Date.parse(body.preparedAt) : nowMs;
  value.preparedAt = Number.isFinite(preparedMs) ? new Date(preparedMs).toISOString() : new Date(nowMs).toISOString();

  if (body.expiresAt) {
    const expMs = Date.parse(body.expiresAt);
    if (Number.isFinite(expMs)) {
      value.expiresAt = new Date(expMs).toISOString();
    }
  }
  if (!value.expiresAt) {
    const hours = Number(body.bestBeforeHours);
    const validHours =
      Number.isFinite(hours) && hours >= 1 && hours <= 72
        ? hours
        : value.category === "Cooked Meals"
          ? 4
          : value.category === "Bakery"
            ? 12
            : 24;
    value.expiresAt = new Date(Date.parse(value.preparedAt) + validHours * 3_600_000).toISOString();
  }

  // Dietary & safety tags + optional photo
  value.dietaryType = body.dietaryType === "Non-Veg" ? "Non-Veg" : "Veg";
  value.safetyTags = Array.isArray(body.safetyTags)
    ? body.safetyTags.filter((t) => typeof t === "string" && t.trim()).slice(0, 6)
    : [];
  if (typeof body.photoUrl === "string" && body.photoUrl.trim().length > 0 && body.photoUrl.length <= 250_000) {
    value.photoUrl = body.photoUrl.trim();
  }

  return { errors, value };
}

/** Validates the body of PATCH /api/records/:id/status. */
export function validateStatusPatch(body = {}, current) {
  const errors = {};
  const patch = {};
  const hasStatus = body.status !== undefined;
  const hasUpvote = body.upvote !== undefined;

  if (!hasStatus && !hasUpvote) {
    errors.body = "Provide a 'status' and/or 'upvote: true'.";
    return { errors, patch };
  }

  if (hasStatus) {
    if (!STATUSES.includes(body.status)) {
      errors.status = `Status must be one of: ${STATUSES.join(", ")}.`;
    } else if (!canTransition(current.status, body.status)) {
      errors.status = `Cannot change status from '${current.status}' to '${body.status}'.`;
    } else {
      patch.status = body.status;
    }
  }

  if (hasUpvote) {
    if (body.upvote !== true) errors.upvote = "'upvote' must be the boolean true.";
    else patch.supportCount = current.supportCount + 1;
  }

  return { errors, patch };
}

/** Validates the body of POST /api/feedback. */
export function validateFeedback(body = {}) {
  const errors = {};
  const value = { name: str(body.name) || "Anonymous", comment: str(body.comment) };

  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Rating must be a whole number from 1 to 5.";
  } else {
    value.rating = rating;
  }

  if (!value.comment) errors.comment = "Please write a short comment.";
  else if (value.comment.length < 3) errors.comment = "Comment must be at least 3 characters.";
  else if (value.comment.length > 600) errors.comment = "Comment must be 600 characters or fewer.";

  if (value.name.length > 80) errors.name = "Name must be 80 characters or fewer.";

  return { errors, value };
}

export const USER_ROLES = ["donor", "volunteer", "receiver"];

export function validateRegister(body = {}) {
  const errors = {};
  const value = {
    name: str(body.name),
    email: str(body.email).toLowerCase(),
    password: typeof body.password === "string" ? body.password : "",
    role: str(body.role) || "volunteer",
    organization: str(body.organization),
  };

  if (!value.name || value.name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (value.name.length > 80) errors.name = "Name must be 80 characters or fewer.";

  if (!value.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!value.password || value.password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  if (!USER_ROLES.includes(value.role)) {
    errors.role = `Role must be one of: ${USER_ROLES.join(", ")}.`;
  }

  if (value.organization.length > 100) {
    errors.organization = "Organization must be 100 characters or fewer.";
  }

  return { errors, value };
}

export function validateLogin(body = {}) {
  const errors = {};
  const value = {
    email: str(body.email).toLowerCase(),
    password: typeof body.password === "string" ? body.password : "",
  };
  if (!value.email) errors.email = "Email is required.";
  if (!value.password) errors.password = "Password is required.";
  return { errors, value };
}

export function validateNewPlace(body = {}) {
  const errors = {};
  const value = {
    name: str(body.name),
    address: str(body.address),
    openHours: str(body.openHours) || "Open daily",
    lat: Number(body.lat),
    lng: Number(body.lng),
    capacityServings: Number(body.capacityServings) || 100,
  };

  if (!value.name || value.name.length < 3) errors.name = "Place name is required.";
  if (!value.address || value.address.length < 4) errors.address = "Address is required.";
  if (!Number.isFinite(value.lat) || value.lat < -90 || value.lat > 90) {
    errors.lat = "Valid latitude is required.";
  }
  if (!Number.isFinite(value.lng) || value.lng < -180 || value.lng > 180) {
    errors.lng = "Valid longitude is required.";
  }
  return { errors, value };
}
