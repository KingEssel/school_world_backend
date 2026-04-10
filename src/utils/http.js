function badRequest(res, message) {
  return res.status(400).json({ message });
}

function notFound(res, message) {
  return res.status(404).json({ message });
}

function serverError(res, err) {
  console.error(err);
  return res.status(500).json({ message: "Server error" });
}

module.exports = { badRequest, notFound, serverError };
