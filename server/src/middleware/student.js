const studentMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  if (req.user.role !== "STUDENT") {
    return res.status(403).json({
      success: false,
      message: "Forbidden: Student access required",
    });
  }

  return next();
};

module.exports = studentMiddleware;
