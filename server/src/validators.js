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
